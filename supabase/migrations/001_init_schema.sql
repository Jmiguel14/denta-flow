-- DentaFlow · 001 · Esquema inicial (multi-tenant por organización)
-- Ejecutar antes que 002_rls_policies.sql.

create extension if not exists btree_gist;

-- ---------------------------------------------------------------------------
-- Utilidad: updated_at automático
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Organizaciones (consultorios / tenants)
-- ---------------------------------------------------------------------------
create table public.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        varchar(255) not null,
  owner_id    uuid not null references auth.users(id) on delete cascade,
  phone       varchar(20),
  email       varchar(255),
  address     text,
  city        varchar(100),
  country     varchar(100),
  timezone    varchar(50) not null default 'America/Guayaquil',
  currency    char(3) not null default 'USD',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint organizations_name_owner_key unique (name, owner_id)
);

create trigger organizations_set_updated_at
  before update on public.organizations
  for each row execute function public.set_updated_at();

-- Miembros del consultorio (permisos por flags)
create table public.organization_users (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references public.organizations(id) on delete cascade,
  user_id             uuid not null references auth.users(id) on delete cascade,
  role                varchar(50) not null default 'assistant'
                      check (role in ('admin', 'dentist', 'assistant')),
  can_manage_users    boolean not null default false,
  can_view_financial  boolean not null default false,
  can_edit_patients   boolean not null default false,
  created_at          timestamptz not null default now(),
  constraint organization_users_org_user_key unique (organization_id, user_id)
);

create index organization_users_user_id_idx on public.organization_users (user_id);

-- Invitaciones pendientes (team-management)
create table public.organization_invitations (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references public.organizations(id) on delete cascade,
  email               varchar(255) not null,
  role                varchar(50) not null default 'assistant'
                      check (role in ('admin', 'dentist', 'assistant')),
  can_manage_users    boolean not null default false,
  can_view_financial  boolean not null default false,
  can_edit_patients   boolean not null default false,
  invited_by          uuid references auth.users(id) on delete set null,
  accepted_at         timestamptz,
  created_at          timestamptz not null default now(),
  constraint organization_invitations_org_email_key unique (organization_id, email)
);

-- ---------------------------------------------------------------------------
-- Pacientes
-- ---------------------------------------------------------------------------
create table public.patients (
  id                  uuid primary key default gen_random_uuid(),
  organization_id     uuid not null references public.organizations(id) on delete cascade,
  first_name          varchar(100) not null,
  last_name           varchar(100) not null,
  email               varchar(255),
  phone               varchar(20),
  date_of_birth       date,
  gender              varchar(20) check (gender in ('M', 'F', 'Other')),
  address             text,
  city                varchar(100),
  country             varchar(100),
  insurance_provider  varchar(255),
  insurance_id        varchar(100),
  allergies           text,
  medical_notes       text,
  first_visit         date not null default current_date,
  last_visit          date,
  total_debt          numeric(10, 2) not null default 0,  -- derivado por trigger
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index patients_org_idx on public.patients (organization_id);
create index patients_org_name_idx on public.patients (organization_id, last_name, first_name);

create trigger patients_set_updated_at
  before update on public.patients
  for each row execute function public.set_updated_at();

-- Planes de tratamiento (antes que appointments por la FK treatment_id)
create table public.treatments (
  id                    uuid primary key default gen_random_uuid(),
  organization_id       uuid not null references public.organizations(id) on delete cascade,
  patient_id            uuid not null references public.patients(id) on delete cascade,
  diagnosis             varchar(500) not null,
  treatment_plan        text not null,
  estimated_sessions    int not null default 1 check (estimated_sessions > 0),
  estimated_total_cost  numeric(10, 2),
  status                varchar(50) not null default 'planned'
                        check (status in ('planned', 'in_progress', 'completed', 'cancelled')),
  start_date            date not null default current_date,
  estimated_end_date    date,
  actual_end_date       date,
  sessions_completed    int not null default 0 check (sessions_completed >= 0),
  total_spent           numeric(10, 2) not null default 0,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index treatments_org_patient_idx on public.treatments (organization_id, patient_id);

create trigger treatments_set_updated_at
  before update on public.treatments
  for each row execute function public.set_updated_at();

-- Historial clínico: inmutable (sin UPDATE/DELETE en RLS)
create table public.patient_history (
  id           uuid primary key default gen_random_uuid(),
  patient_id   uuid not null references public.patients(id) on delete cascade,
  event_type   varchar(50) not null
               check (event_type in ('visit', 'diagnosis', 'treatment_start', 'treatment_complete', 'note')),
  description  text,
  created_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now()
);

create index patient_history_patient_idx on public.patient_history (patient_id, created_at);

-- ---------------------------------------------------------------------------
-- Citas
-- ---------------------------------------------------------------------------
create table public.appointments (
  id                         uuid primary key default gen_random_uuid(),
  organization_id            uuid not null references public.organizations(id) on delete cascade,
  patient_id                 uuid not null references public.patients(id) on delete cascade,
  scheduled_at               timestamptz not null,
  estimated_duration_minutes int not null default 30 check (estimated_duration_minutes > 0),
  ends_at                    timestamptz not null,  -- calculado por trigger
  appointment_type           varchar(50) not null default 'consultation'
                             check (appointment_type in ('consultation', 'treatment', 'control', 'emergency', 'followup')),
  status                     varchar(50) not null default 'scheduled'
                             check (status in ('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show')),
  notes                      text,
  treatment_id               uuid references public.treatments(id) on delete set null,
  procedure_description      text,
  dentist_notes              text,
  actual_duration_minutes    int check (actual_duration_minutes is null or actual_duration_minutes >= 0),
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now(),
  -- Sin solapamientos dentro de la organización (citas canceladas o no asistidas no bloquean)
  constraint appointments_no_overlap
    exclude using gist (
      organization_id with =,
      tstzrange(scheduled_at, ends_at, '[)') with &&
    ) where (status not in ('cancelled', 'no_show'))
);

create index appointments_org_time_idx on public.appointments (organization_id, scheduled_at);
create index appointments_patient_idx on public.appointments (patient_id);

create or replace function public.appointments_before_write()
returns trigger
language plpgsql
as $$
begin
  new.ends_at := new.scheduled_at + make_interval(mins => new.estimated_duration_minutes);
  new.updated_at := now();
  return new;
end;
$$;

create trigger appointments_before_write
  before insert or update on public.appointments
  for each row execute function public.appointments_before_write();

-- Recordatorios (la tabla existe; el envío es fase posterior)
create table public.appointment_reminders (
  id              uuid primary key default gen_random_uuid(),
  appointment_id  uuid not null references public.appointments(id) on delete cascade,
  reminder_type   varchar(50) not null
                  check (reminder_type in ('at_booking', 'day_before', 'morning_of', 'custom')),
  scheduled_for   timestamptz,
  status          varchar(50) not null default 'pending'
                  check (status in ('pending', 'sent', 'failed')),
  created_at      timestamptz not null default now()
);

create index appointment_reminders_appointment_idx on public.appointment_reminders (appointment_id);

-- ---------------------------------------------------------------------------
-- Catálogo de servicios
-- ---------------------------------------------------------------------------
create table public.services_catalog (
  id                         uuid primary key default gen_random_uuid(),
  organization_id            uuid not null references public.organizations(id) on delete cascade,
  name                       varchar(255) not null,
  description                text,
  default_price              numeric(10, 2) not null check (default_price >= 0),
  estimated_duration_minutes int not null default 30 check (estimated_duration_minutes > 0),
  category                   varchar(100),
  is_active                  boolean not null default true,
  created_at                 timestamptz not null default now(),
  constraint services_catalog_org_name_key unique (organization_id, name)
);

-- ---------------------------------------------------------------------------
-- Facturas y pagos
-- ---------------------------------------------------------------------------
create table public.invoices (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  patient_id      uuid not null references public.patients(id) on delete cascade,
  appointment_id  uuid references public.appointments(id) on delete set null,
  invoice_number  varchar(50) not null,  -- INV-AAAA-NNN, único por organización
  subtotal        numeric(10, 2) not null check (subtotal >= 0),
  discount        numeric(10, 2) not null default 0 check (discount >= 0),
  total           numeric(10, 2) not null check (total >= 0),
  payment_method  varchar(50) check (payment_method in ('cash', 'card', 'transfer', 'insurance', 'credit')),
  payment_status  varchar(50) not null default 'pending'
                  check (payment_status in ('pending', 'partial', 'paid')),
  amount_paid     numeric(10, 2) not null default 0,       -- derivado de payments
  amount_pending  numeric(10, 2) not null default 0,       -- derivado (total - amount_paid)
  services        jsonb,   -- [{"service": "Consulta", "qty": 1, "unit_price": 50, "subtotal": 50}]
  invoice_date    timestamptz not null default now(),
  due_date        date,
  paid_at         timestamptz,
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint invoices_org_number_key unique (organization_id, invoice_number)
);

create index invoices_org_idx on public.invoices (organization_id, invoice_date);
create index invoices_patient_idx on public.invoices (patient_id);

create or replace function public.invoices_before_write()
returns trigger
language plpgsql
as $$
declare
  v_year text := to_char(now(), 'YYYY');
  v_next int;
begin
  if tg_op = 'INSERT' and new.invoice_number is null then
    select count(*) + 1 into v_next
      from public.invoices
     where organization_id = new.organization_id
       and invoice_number like 'INV-' || v_year || '-%';
    new.invoice_number := 'INV-' || v_year || '-' || lpad(v_next::text, 3, '0');
  end if;

  new.amount_pending := new.total - new.amount_paid;
  new.payment_status := case
                          when new.amount_paid <= 0 then 'pending'
                          when new.amount_paid >= new.total then 'paid'
                          else 'partial'
                        end;
  new.paid_at := case
                   when new.payment_status = 'paid' then coalesce(new.paid_at, now())
                   else null
                 end;
  new.updated_at := now();
  return new;
end;
$$;

create trigger invoices_before_write
  before insert or update on public.invoices
  for each row execute function public.invoices_before_write();

create table public.payments (
  id              uuid primary key default gen_random_uuid(),
  invoice_id      uuid not null references public.invoices(id) on delete cascade,
  amount          numeric(10, 2) not null check (amount > 0),
  payment_method  varchar(50) not null
                  check (payment_method in ('cash', 'card', 'transfer', 'insurance', 'credit')),
  payment_date    timestamptz not null default now(),
  reference       varchar(255),
  notes           text,
  created_by      uuid references auth.users(id) on delete set null,
  created_at      timestamptz not null default now()
);

create index payments_invoice_idx on public.payments (invoice_id);

-- Impide pagar más del saldo pendiente
create or replace function public.payments_before_insert()
returns trigger
language plpgsql
as $$
declare
  v_remaining numeric(10, 2);
begin
  select i.total - i.amount_paid into v_remaining
    from public.invoices i
   where i.id = new.invoice_id
   for update;

  if new.amount > v_remaining then
    raise exception 'El pago (%) supera el saldo pendiente (%)', new.amount, v_remaining
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger payments_before_insert
  before insert on public.payments
  for each row execute function public.payments_before_insert();

-- Recalcula amount_paid de la factura tras insertar o borrar pagos
create or replace function public.payments_after_change()
returns trigger
language plpgsql
as $$
declare
  v_invoice_id uuid := coalesce(new.invoice_id, old.invoice_id);
begin
  update public.invoices i
     set amount_paid = s.paid
    from (select coalesce(sum(p.amount), 0) as paid
            from public.payments p
           where p.invoice_id = v_invoice_id) s
   where i.id = v_invoice_id;
  return null;
end;
$$;

create trigger payments_after_change
  after insert or delete on public.payments
  for each row execute function public.payments_after_change();

-- ---------------------------------------------------------------------------
-- Saldo del paciente (derivado de facturas)
-- ---------------------------------------------------------------------------
create or replace function public.invoices_refresh_patient_debt()
returns trigger
language plpgsql
as $$
begin
  update public.patients p
     set total_debt = s.debt
    from (select coalesce(sum(i.amount_pending), 0) as debt
            from public.invoices i
           where i.patient_id = coalesce(new.patient_id, old.patient_id)) s
   where p.id = coalesce(new.patient_id, old.patient_id);
  return null;
end;
$$;

create trigger invoices_refresh_patient_debt
  after insert or update or delete on public.invoices
  for each row execute function public.invoices_refresh_patient_debt();

-- ---------------------------------------------------------------------------
-- Auditoría (escrita solo por trigger; sin políticas de escritura para clientes)
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id               uuid primary key default gen_random_uuid(),
  organization_id  uuid not null references public.organizations(id) on delete cascade,
  user_id          uuid references auth.users(id) on delete set null,
  action           varchar(50) not null,
  table_name       varchar(100) not null,
  record_id        uuid,
  old_values       jsonb,
  new_values       jsonb,
  created_at       timestamptz not null default now()
);

create index audit_log_org_idx on public.audit_log (organization_id, created_at);

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_log
    (organization_id, user_id, action, table_name, record_id, old_values, new_values)
  values (
    (to_jsonb(coalesce(new, old)) ->> 'organization_id')::uuid,
    auth.uid(),
    lower(tg_op),
    tg_table_name,
    (to_jsonb(coalesce(new, old)) ->> 'id')::uuid,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end;
$$;

create trigger audit_patients
  after insert or update or delete on public.patients
  for each row execute function public.write_audit_log();

create trigger audit_appointments
  after insert or update or delete on public.appointments
  for each row execute function public.write_audit_log();

create trigger audit_invoices
  after insert or update or delete on public.invoices
  for each row execute function public.write_audit_log();

create trigger audit_organization_users
  after insert or update or delete on public.organization_users
  for each row execute function public.write_audit_log();
