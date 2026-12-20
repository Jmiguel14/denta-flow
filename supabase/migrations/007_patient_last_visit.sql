-- 007: patients.last_visit se deriva de la cita completada más reciente.
--
-- last_visit = fecha local (America/Guayaquil) de la última cita con estado 'completed'.
-- Se recalcula con un trigger sobre appointments, así que no depende de quién edita la cita
-- ni de políticas RLS de patients (security definer, igual que el saldo de la 006).
-- Si el paciente no tiene citas completadas, last_visit queda en null.

-- Backfill: recalcula todos los pacientes existentes.
update public.patients p
   set last_visit = s.last_visit
  from (
    select p2.id,
           (select max((a.scheduled_at at time zone 'America/Guayaquil')::date)
              from public.appointments a
             where a.patient_id = p2.id
               and a.status = 'completed') as last_visit
      from public.patients p2
  ) s
 where s.id = p.id;

create or replace function public.appointments_refresh_patient_last_visit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Recalcula el paciente nuevo (insert/update) y, si cambió, el anterior (update/delete).
  update public.patients p
     set last_visit = (
           select max((a.scheduled_at at time zone 'America/Guayaquil')::date)
             from public.appointments a
            where a.patient_id = p.id
              and a.status = 'completed'
         )
   where p.id in (
           select x.patient_id
             from (values (new.patient_id), (old.patient_id)) as x(patient_id)
            where x.patient_id is not null
         );
  return null;
end;
$$;

drop trigger if exists appointments_refresh_patient_last_visit on public.appointments;
create trigger appointments_refresh_patient_last_visit
  after insert or update or delete on public.appointments
  for each row execute function public.appointments_refresh_patient_last_visit();
