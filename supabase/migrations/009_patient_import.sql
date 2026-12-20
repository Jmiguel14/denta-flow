-- 009_patient_import.sql
-- Importación de pacientes desde CSV: lotes, importar y deshacer.

-- ---------------------------------------------------------------------------
-- Lotes
-- ---------------------------------------------------------------------------
create table public.patient_import_batches (
  id              uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  file_name       varchar(255) not null,
  rows_created    integer not null default 0 check (rows_created >= 0),
  status          varchar(20) not null default 'imported' check (status in ('imported', 'reverted')),
  created_by      uuid references auth.users(id) on delete set null default auth.uid(),
  created_at      timestamptz not null default now(),
  reverted_by     uuid references auth.users(id) on delete set null,
  reverted_at     timestamptz
);

create index patient_import_batches_org_idx on public.patient_import_batches (organization_id, created_at desc);

alter table public.patient_import_batches enable row level security;

create policy patient_import_batches_select on public.patient_import_batches
  for select using (public.is_org_member(organization_id));

create policy patient_import_batches_insert on public.patient_import_batches
  for insert with check (public.can_edit_patients_org(organization_id));

create policy patient_import_batches_update on public.patient_import_batches
  for update using (public.can_edit_patients_org(organization_id))
  with check (public.can_edit_patients_org(organization_id));

-- Sin política de delete: los lotes no se borran, se revierten.

create trigger audit_patient_import_batches
  after insert or update or delete on public.patient_import_batches
  for each row execute function public.write_audit_log();

-- ---------------------------------------------------------------------------
-- Pacientes: referencia al lote que los creó
-- ---------------------------------------------------------------------------
alter table public.patients
  add column import_batch_id uuid references public.patient_import_batches(id) on delete set null;

create index patients_import_batch_idx on public.patients (import_batch_id) where import_batch_id is not null;

-- ---------------------------------------------------------------------------
-- Importar: security invoker, así RLS de patients aplica al usuario.
-- Todo ocurre en una transacción: si una fila falla, no queda nada.
-- p_rows: array JSON de filas ya validadas por la aplicación.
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
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) = 0 then
    raise exception 'Sin filas para importar' using errcode = '22023';
  end if;
  if jsonb_array_length(p_rows) > 500 then
    raise exception 'El archivo supera 500 filas' using errcode = '22023';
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
-- Deshacer: security definer para poder borrar (la política de delete de
-- patients pide gestionar usuarios), así que hace sus propias comprobaciones.
-- Solo borra pacientes del lote que no cambiaron después de la importación
-- y que no tienen citas, facturas, tratamientos ni historial.
-- ---------------------------------------------------------------------------
create or replace function public.revert_patient_import(p_batch uuid)
returns table (deleted_count integer, kept_count integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_created timestamptz;
  v_deleted integer := 0;
  v_kept integer := 0;
begin
  select b.organization_id, b.created_at
    into v_org, v_created
    from public.patient_import_batches b
   where b.id = p_batch
     and b.status = 'imported'
     and public.is_org_member(b.organization_id);

  if v_org is null then
    raise exception 'El lote no existe o ya fue revertido' using errcode = 'P0002';
  end if;

  if not public.can_edit_patients_org(v_org) then
    raise exception 'No tienes permiso para editar pacientes' using errcode = '42501';
  end if;

  delete from public.patients p
   where p.import_batch_id = p_batch
     and p.organization_id = v_org
     and p.updated_at <= v_created
     and not exists (select 1 from public.appointments a where a.patient_id = p.id)
     and not exists (select 1 from public.invoices i where i.patient_id = p.id)
     and not exists (select 1 from public.treatments t where t.patient_id = p.id)
     and not exists (select 1 from public.patient_history h where h.patient_id = p.id);
  get diagnostics v_deleted = row_count;

  select count(*)::integer into v_kept
    from public.patients p
   where p.import_batch_id = p_batch;

  update public.patient_import_batches
     set status = 'reverted',
         reverted_by = auth.uid(),
         reverted_at = now()
   where id = p_batch;

  return query select v_deleted, v_kept;
end;
$$;

-- ---------------------------------------------------------------------------
-- Vista previa de deshacer: cuenta sin cambiar nada, con la misma regla que
-- revert_patient_import.
-- ---------------------------------------------------------------------------
create or replace function public.preview_patient_import_revert(p_batch uuid)
returns table (deletable_count integer, kept_count integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_org uuid;
  v_created timestamptz;
begin
  select b.organization_id, b.created_at
    into v_org, v_created
    from public.patient_import_batches b
   where b.id = p_batch
     and b.status = 'imported'
     and public.is_org_member(b.organization_id);

  if v_org is null then
    raise exception 'El lote no existe o ya fue revertido' using errcode = 'P0002';
  end if;

  if not public.can_edit_patients_org(v_org) then
    raise exception 'No tienes permiso para editar pacientes' using errcode = '42501';
  end if;

  return query
  select
    count(*) filter (
      where p.updated_at <= v_created
        and not exists (select 1 from public.appointments a where a.patient_id = p.id)
        and not exists (select 1 from public.invoices i where i.patient_id = p.id)
        and not exists (select 1 from public.treatments t where t.patient_id = p.id)
        and not exists (select 1 from public.patient_history h where h.patient_id = p.id)
    )::integer,
    count(*) filter (
      where not (
        p.updated_at <= v_created
        and not exists (select 1 from public.appointments a where a.patient_id = p.id)
        and not exists (select 1 from public.invoices i where i.patient_id = p.id)
        and not exists (select 1 from public.treatments t where t.patient_id = p.id)
        and not exists (select 1 from public.patient_history h where h.patient_id = p.id)
      )
    )::integer
  from public.patients p
  where p.import_batch_id = p_batch;
end;
$$;

revoke execute on function public.import_patients(uuid, text, jsonb) from public, anon;
revoke execute on function public.revert_patient_import(uuid) from public, anon;
revoke execute on function public.preview_patient_import_revert(uuid) from public, anon;
grant execute on function public.preview_patient_import_revert(uuid) to authenticated;
grant execute on function public.import_patients(uuid, text, jsonb) to authenticated;
grant execute on function public.revert_patient_import(uuid) to authenticated;
