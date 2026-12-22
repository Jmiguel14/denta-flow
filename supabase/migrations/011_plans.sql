-- 011: planes por organización y límites aplicados en base de datos.
-- Ejecutar DESPUÉS de revisar la consulta previa de organizaciones con más de 100 pacientes.

-- ---------------------------------------------------------------------------
-- Planes y cuentas de plataforma
-- ---------------------------------------------------------------------------
create table public.plans (
  code          varchar(50) primary key,
  name          varchar(100) not null,
  max_patients  integer check (max_patients is null or max_patients > 0),
  max_members   integer check (max_members is null or max_members > 0),
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

insert into public.plans (code, name, max_patients, max_members) values
  ('freemium', 'Gratis', 100, 2),
  ('a_medida', 'A medida', null, null);

alter table public.plans enable row level security;
create policy plans_select on public.plans for select to authenticated using (true);

-- Cuentas que pueden cambiar el plan de una organización. Se llenan con SQL, una vez.
create table public.platform_admins (
  user_id     uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);

alter table public.platform_admins enable row level security;
-- Sin políticas: ningún cliente lee ni escribe esta tabla directamente.

-- ---------------------------------------------------------------------------
-- Plan por organización
-- ---------------------------------------------------------------------------
alter table public.organizations
  add column plan_code varchar(50) not null default 'freemium' references public.plans(code),
  add column plan_changed_at timestamptz,
  add column plan_changed_by uuid references auth.users(id) on delete set null;

-- El dueño puede actualizar su organización, así que el plan se protege con un trigger:
-- solo cambia dentro de set_organization_plan, que activa una marca de transacción.
create or replace function public.protect_organization_plan()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.plan_code is distinct from old.plan_code
     or new.plan_changed_at is distinct from old.plan_changed_at
     or new.plan_changed_by is distinct from old.plan_changed_by then
    if coalesce(current_setting('app.plan_change_allowed', true), '') <> 'on' then
      raise exception 'El plan solo lo cambia la plataforma' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger organizations_protect_plan
  before update on public.organizations
  for each row execute function public.protect_organization_plan();

-- ---------------------------------------------------------------------------
-- Límite de pacientes
-- ---------------------------------------------------------------------------
create or replace function public.enforce_patient_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max integer;
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtext('patients_limit:' || new.organization_id::text));

  select p.max_patients into v_max
    from public.organizations o
    join public.plans p on p.code = o.plan_code
   where o.id = new.organization_id;

  if v_max is null then
    return new;
  end if;

  select count(*) into v_count from public.patients where organization_id = new.organization_id;
  if v_count >= v_max then
    raise exception 'plan_limit_reached' using errcode = 'P0001', hint = 'patients:' || greatest(v_max - v_count, 0);
  end if;
  return new;
end;
$$;

create trigger patients_enforce_plan_limit
  before insert on public.patients
  for each row execute function public.enforce_patient_limit();

-- ---------------------------------------------------------------------------
-- Límite de miembros
-- ---------------------------------------------------------------------------
create or replace function public.enforce_member_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_max integer;
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtext('members_limit:' || new.organization_id::text));

  select p.max_members into v_max
    from public.organizations o
    join public.plans p on p.code = o.plan_code
   where o.id = new.organization_id;

  if v_max is null then
    return new;
  end if;

  select count(*) into v_count from public.organization_users where organization_id = new.organization_id;
  if v_count >= v_max then
    raise exception 'plan_limit_reached' using errcode = 'P0001', hint = 'members:' || greatest(v_max - v_count, 0);
  end if;
  return new;
end;
$$;

create trigger organization_users_enforce_plan_limit
  before insert on public.organization_users
  for each row execute function public.enforce_member_limit();

-- ---------------------------------------------------------------------------
-- Importación: comprobación previa del total
-- ---------------------------------------------------------------------------
create or replace function public.import_patients(p_org uuid, p_file_name text, p_rows jsonb)
returns table (batch_id uuid, created_count integer)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_batch uuid;
  v_count integer;
  v_max integer;
  v_existing integer;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 then
    raise exception 'Sin filas para importar' using errcode = '22023';
  end if;
  if jsonb_array_length(p_rows) > 500 then
    raise exception 'El archivo supera 500 filas' using errcode = '22023';
  end if;

  select p.max_patients into v_max
    from public.organizations o
    join public.plans p on p.code = o.plan_code
   where o.id = p_org;

  if v_max is not null then
    select count(*) into v_existing from public.patients where organization_id = p_org;
    if v_existing + jsonb_array_length(p_rows) > v_max then
      raise exception 'plan_limit_reached' using errcode = 'P0001',
        hint = 'patients:' || greatest(v_max - v_existing, 0);
    end if;
  end if;

  insert into public.patient_import_batches (organization_id, file_name)
  values (p_org, left(p_file_name, 255))
  returning id into v_batch;

  insert into public.patients (
    organization_id, import_batch_id, first_name, last_name,
    document_type, document_number, phone, email, date_of_birth,
    city, allergies, medical_notes
  )
  select
    p_org,
    v_batch,
    r->>'first_name',
    r->>'last_name',
    r->>'document_type',
    nullif(r->>'document_number', ''),
    nullif(r->>'phone', ''),
    nullif(r->>'email', ''),
    nullif(r->>'date_of_birth', '')::date,
    nullif(r->>'city', ''),
    nullif(r->>'allergies', ''),
    nullif(r->>'medical_notes', '')
  from jsonb_array_elements(p_rows) as r;

  get diagnostics v_count = row_count;

  update public.patient_import_batches
     set rows_created = v_count
   where id = v_batch;

  return query select v_batch, v_count;
end;
$$;

-- ---------------------------------------------------------------------------
-- Cambio de plan: solo cuentas de plataforma
-- ---------------------------------------------------------------------------
create or replace function public.set_organization_plan(p_org uuid, p_plan text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  if auth.uid() is null or not exists (
    select 1 from public.platform_admins where user_id = auth.uid()
  ) then
    raise exception 'No autorizado' using errcode = '42501';
  end if;

  if not exists (select 1 from public.plans where code = p_plan and active) then
    raise exception 'Plan no válido' using errcode = '22023';
  end if;

  select plan_code into v_old from public.organizations where id = p_org for update;
  if v_old is null then
    raise exception 'Consultorio no encontrado' using errcode = 'P0002';
  end if;

  perform set_config('app.plan_change_allowed', 'on', true);

  update public.organizations
     set plan_code = p_plan,
         plan_changed_at = now(),
         plan_changed_by = auth.uid()
   where id = p_org;

  insert into public.audit_log (organization_id, user_id, action, table_name, record_id, old_values, new_values)
  values (
    p_org, auth.uid(), 'update', 'organizations', p_org,
    jsonb_build_object('plan_code', v_old),
    jsonb_build_object('plan_code', p_plan)
  );
end;
$$;

revoke execute on function public.set_organization_plan(uuid, text) from public, anon;
grant execute on function public.set_organization_plan(uuid, text) to authenticated;

-- Lectura del uso del plan para la interfaz (solo miembros de la organización).
create or replace function public.get_plan_usage(p_org uuid)
returns table (plan_code text, plan_name text, max_patients integer, max_members integer, patients_used bigint, members_used bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.code,
    p.name,
    p.max_patients,
    p.max_members,
    (select count(*) from public.patients pa where pa.organization_id = o.id),
    (select count(*) from public.organization_users ou where ou.organization_id = o.id)
  from public.organizations o
  join public.plans p on p.code = o.plan_code
  where o.id = p_org
    and public.is_org_member(p_org);
$$;

revoke execute on function public.get_plan_usage(uuid) from public, anon;
grant execute on function public.get_plan_usage(uuid) to authenticated;
