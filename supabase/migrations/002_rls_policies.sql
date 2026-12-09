-- DentaFlow · 002 · Funciones de permisos y políticas RLS
-- Ejecutar después de 001_init_schema.sql.
-- Las funciones son SECURITY DEFINER para que las políticas de organization_users
-- no se consulten a sí mismas (evita recursión infinita).

-- ---------------------------------------------------------------------------
-- Funciones de permiso
-- ---------------------------------------------------------------------------
create or replace function public.is_org_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_users ou
     where ou.organization_id = org and ou.user_id = auth.uid()
  );
$$;

create or replace function public.can_manage_org_users(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_users ou
     where ou.organization_id = org and ou.user_id = auth.uid() and ou.can_manage_users
  );
$$;

create or replace function public.can_view_financial_org(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_users ou
     where ou.organization_id = org and ou.user_id = auth.uid() and ou.can_view_financial
  );
$$;

create or replace function public.can_edit_patients_org(org uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.organization_users ou
     where ou.organization_id = org and ou.user_id = auth.uid() and ou.can_edit_patients
  );
$$;

-- ---------------------------------------------------------------------------
-- Activar RLS en todas las tablas
-- ---------------------------------------------------------------------------
alter table public.organizations            enable row level security;
alter table public.organization_users       enable row level security;
alter table public.organization_invitations enable row level security;
alter table public.patients                 enable row level security;
alter table public.treatments               enable row level security;
alter table public.patient_history          enable row level security;
alter table public.appointments             enable row level security;
alter table public.appointment_reminders    enable row level security;
alter table public.services_catalog         enable row level security;
alter table public.invoices                 enable row level security;
alter table public.payments                 enable row level security;
alter table public.audit_log                enable row level security;

-- ---------------------------------------------------------------------------
-- organizations
--   La creación se hace con la función RPC create_organization (security definer).
-- ---------------------------------------------------------------------------
create policy organizations_select on public.organizations
  for select using (owner_id = auth.uid() or public.is_org_member(id));

create policy organizations_update on public.organizations
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- ---------------------------------------------------------------------------
-- organization_users
-- ---------------------------------------------------------------------------
create policy organization_users_select on public.organization_users
  for select using (public.is_org_member(organization_id));

create policy organization_users_insert on public.organization_users
  for insert with check (public.can_manage_org_users(organization_id));

create policy organization_users_update on public.organization_users
  for update using (public.can_manage_org_users(organization_id))
  with check (public.can_manage_org_users(organization_id));

create policy organization_users_delete on public.organization_users
  for delete using (public.can_manage_org_users(organization_id));

-- ---------------------------------------------------------------------------
-- organization_invitations (solo quien administra usuarios)
-- ---------------------------------------------------------------------------
create policy organization_invitations_all on public.organization_invitations
  for all using (public.can_manage_org_users(organization_id))
  with check (public.can_manage_org_users(organization_id));

-- ---------------------------------------------------------------------------
-- patients
--   Ver y crear: cualquier miembro. Editar: can_edit_patients. Borrar: admin.
-- ---------------------------------------------------------------------------
create policy patients_select on public.patients
  for select using (public.is_org_member(organization_id));

create policy patients_insert on public.patients
  for insert with check (public.is_org_member(organization_id));

create policy patients_update on public.patients
  for update using (public.can_edit_patients_org(organization_id))
  with check (public.can_edit_patients_org(organization_id));

create policy patients_delete on public.patients
  for delete using (public.can_manage_org_users(organization_id));

-- ---------------------------------------------------------------------------
-- treatments
-- ---------------------------------------------------------------------------
create policy treatments_select on public.treatments
  for select using (public.is_org_member(organization_id));

create policy treatments_insert on public.treatments
  for insert with check (public.can_edit_patients_org(organization_id));

create policy treatments_update on public.treatments
  for update using (public.can_edit_patients_org(organization_id))
  with check (public.can_edit_patients_org(organization_id));

create policy treatments_delete on public.treatments
  for delete using (public.can_manage_org_users(organization_id));

-- ---------------------------------------------------------------------------
-- patient_history (inmutable: sin update ni delete para clientes)
-- ---------------------------------------------------------------------------
create policy patient_history_select on public.patient_history
  for select using (
    exists (
      select 1 from public.patients p
       where p.id = patient_history.patient_id
         and public.is_org_member(p.organization_id)
    )
  );

create policy patient_history_insert on public.patient_history
  for insert with check (
    exists (
      select 1 from public.patients p
       where p.id = patient_history.patient_id
         and public.is_org_member(p.organization_id)
    )
  );

-- ---------------------------------------------------------------------------
-- appointments
-- ---------------------------------------------------------------------------
create policy appointments_select on public.appointments
  for select using (public.is_org_member(organization_id));

create policy appointments_insert on public.appointments
  for insert with check (public.is_org_member(organization_id));

create policy appointments_update on public.appointments
  for update using (public.is_org_member(organization_id))
  with check (public.is_org_member(organization_id));

create policy appointments_delete on public.appointments
  for delete using (public.can_manage_org_users(organization_id));

-- ---------------------------------------------------------------------------
-- appointment_reminders (solo lectura para clientes; lo escribe el backend)
-- ---------------------------------------------------------------------------
create policy appointment_reminders_select on public.appointment_reminders
  for select using (
    exists (
      select 1 from public.appointments a
       where a.id = appointment_reminders.appointment_id
         and public.is_org_member(a.organization_id)
    )
  );

-- ---------------------------------------------------------------------------
-- services_catalog
-- ---------------------------------------------------------------------------
create policy services_catalog_select on public.services_catalog
  for select using (public.is_org_member(organization_id));

create policy services_catalog_write on public.services_catalog
  for all using (public.can_manage_org_users(organization_id))
  with check (public.can_manage_org_users(organization_id));

-- ---------------------------------------------------------------------------
-- invoices (financiero)
-- ---------------------------------------------------------------------------
create policy invoices_select on public.invoices
  for select using (public.can_view_financial_org(organization_id));

create policy invoices_insert on public.invoices
  for insert with check (public.can_view_financial_org(organization_id));

create policy invoices_update on public.invoices
  for update using (public.can_view_financial_org(organization_id))
  with check (public.can_view_financial_org(organization_id));

create policy invoices_delete on public.invoices
  for delete using (public.can_manage_org_users(organization_id));

-- ---------------------------------------------------------------------------
-- payments (financiero, a través de la factura)
-- ---------------------------------------------------------------------------
create policy payments_select on public.payments
  for select using (
    exists (
      select 1 from public.invoices i
       where i.id = payments.invoice_id
         and public.can_view_financial_org(i.organization_id)
    )
  );

create policy payments_insert on public.payments
  for insert with check (
    exists (
      select 1 from public.invoices i
       where i.id = payments.invoice_id
         and public.can_view_financial_org(i.organization_id)
    )
  );

create policy payments_delete on public.payments
  for delete using (
    exists (
      select 1 from public.invoices i
       where i.id = payments.invoice_id
         and public.can_manage_org_users(i.organization_id)
    )
  );

-- ---------------------------------------------------------------------------
-- audit_log (solo administradores pueden leer; escritura solo por trigger)
-- ---------------------------------------------------------------------------
create policy audit_log_select on public.audit_log
  for select using (public.can_manage_org_users(organization_id));
