-- 006: el saldo del paciente se actualiza aunque quien registra la factura no pueda editar pacientes.
--
-- Antes, invoices_refresh_patient_debt hacía UPDATE sobre public.patients con los permisos de quien
-- ejecuta la factura. Si ese usuario tenía permiso financiero pero no can_edit_patients, la política
-- RLS de patients filtraba el UPDATE y total_debt quedaba desactualizado sin ningún error.
-- La función pasa a security definer: solo recalcula el saldo derivado de las facturas.

create or replace function public.invoices_refresh_patient_debt()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Paciente nuevo (insert/update) y, si cambió, el anterior (update).
  update public.patients p
     set total_debt = (
           select coalesce(sum(i.amount_pending), 0)
             from public.invoices i
            where i.patient_id = p.id
         )
   where p.id in (
           select x.patient_id
             from (values (new.patient_id), (old.patient_id)) as x(patient_id)
            where x.patient_id is not null
         );
  return null;
end;
$$;
