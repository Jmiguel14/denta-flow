-- Numeración de facturas: INV-AAAA-NNN por organización.
-- Antes se usaba count(*) + 1, que repetía números después de borrar una factura.
-- Ahora toma el mayor consecutivo del año + 1, con un bloqueo por organización y año
-- para que dos facturas creadas al mismo tiempo no reciban el mismo número.

create or replace function public.invoices_before_write()
returns trigger
language plpgsql
as $$
declare
  v_year text := to_char(now(), 'YYYY');
  v_next int;
begin
  if tg_op = 'INSERT' and new.invoice_number is null then
    perform pg_advisory_xact_lock(hashtextextended(new.organization_id::text || ':' || v_year, 0));

    select coalesce(max(substring(invoice_number from '(\d+)$')::int), 0) + 1 into v_next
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
