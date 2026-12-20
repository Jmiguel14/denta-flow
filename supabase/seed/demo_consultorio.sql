-- Datos de demostración para el video de ventas. TODO FICTICIO.
--
-- Solo escribe en el consultorio "Consultorio Demo" (id fijo abajo). No toca otros consultorios.
-- Ejecutar en el SQL editor de Supabase. Si ya tiene pacientes, no hace nada.
-- Los triggers calculan saldos, estados, numeración de facturas, última visita y finalización de citas.

do $$
declare
  v_org uuid := '439b5430-4b3f-419f-8f14-9a1899902485';
  v_ana uuid; v_luis uuid; v_maria uuid; v_carlos uuid; v_sofia uuid; v_jorge uuid; v_valentina uuid; v_diego uuid;
  v_inv uuid;
begin
  if exists (select 1 from public.patients where organization_id = v_org) then
    raise notice 'El consultorio demo ya tiene pacientes. No se insertó nada.';
    return;
  end if;

  -- Catálogo de servicios
  insert into public.services_catalog (organization_id, name, default_price, estimated_duration_minutes, category) values
    (v_org, 'Consulta general', 25, 30, 'Consultas'),
    (v_org, 'Limpieza dental', 40, 45, 'Preventiva'),
    (v_org, 'Resina', 60, 60, 'Restauración'),
    (v_org, 'Endodoncia', 180, 90, 'Endodoncia'),
    (v_org, 'Blanqueamiento', 150, 60, 'Estética'),
    (v_org, 'Extracción simple', 35, 30, 'Cirugía');

  -- Pacientes
  insert into public.patients (organization_id, first_name, last_name, phone, email, city, country, date_of_birth, first_visit)
  values
    (v_org, 'Ana', 'Torres', '0991000001', 'ana.torres@example.com', 'Guayaquil', 'Ecuador', '1989-04-12', '2026-09-03') returning id into v_ana;
  insert into public.patients (organization_id, first_name, last_name, phone, email, city, country, date_of_birth, first_visit)
  values (v_org, 'Luis', 'Mora', '0991000002', 'luis.mora@example.com', 'Guayaquil', 'Ecuador', '1975-11-30', '2026-08-18') returning id into v_luis;
  insert into public.patients (organization_id, first_name, last_name, phone, email, city, country, date_of_birth, first_visit)
  values (v_org, 'María', 'Vélez', '0991000003', 'maria.velez@example.com', 'Samborondón', 'Ecuador', '1993-07-05', '2026-10-01') returning id into v_maria;
  insert into public.patients (organization_id, first_name, last_name, phone, email, city, country, date_of_birth, first_visit)
  values (v_org, 'Carlos', 'Paredes', '0991000004', 'carlos.paredes@example.com', 'Guayaquil', 'Ecuador', '1981-02-20', '2026-06-14') returning id into v_carlos;
  insert into public.patients (organization_id, first_name, last_name, phone, email, city, country, date_of_birth, first_visit)
  values (v_org, 'Sofía', 'Andrade', '0991000005', 'sofia.andrade@example.com', 'Guayaquil', 'Ecuador', '1998-09-16', '2026-11-02') returning id into v_sofia;
  insert into public.patients (organization_id, first_name, last_name, phone, email, city, country, date_of_birth, first_visit)
  values (v_org, 'Jorge', 'Salazar', '0991000006', 'jorge.salazar@example.com', 'Durán', 'Ecuador', '1969-12-01', '2026-05-22') returning id into v_jorge;
  insert into public.patients (organization_id, first_name, last_name, phone, email, city, country, date_of_birth, first_visit)
  values (v_org, 'Valentina', 'Cedeño', '0991000007', 'valentina.cedeno@example.com', 'Guayaquil', 'Ecuador', '2004-03-08', '2026-11-20') returning id into v_valentina;
  insert into public.patients (organization_id, first_name, last_name, phone, email, city, country, date_of_birth, first_visit)
  values (v_org, 'Diego', 'Ortiz', '0991000008', 'diego.ortiz@example.com', 'Guayaquil', 'Ecuador', '1990-06-25', '2026-10-15') returning id into v_diego;

  -- Citas completadas (historial). Hora local Guayaquil (UTC-5).
  insert into public.appointments (organization_id, patient_id, scheduled_at, ends_at, estimated_duration_minutes, appointment_type, status, notes)
  values
    (v_org, v_ana,   '2026-12-02 09:00-05', '2026-12-02 09:00-05', 45, 'consultation', 'completed', 'Limpieza semestral'),
    (v_org, v_luis,  '2026-12-04 10:30-05', '2026-12-04 10:30-05', 60, 'treatment',    'completed', 'Resina pieza 36'),
    (v_org, v_carlos,'2026-12-07 15:00-05', '2026-12-07 15:00-05', 45, 'control',      'completed', 'Control de limpieza'),
    (v_org, v_sofia, '2026-12-08 11:00-05', '2026-12-08 11:00-05', 60, 'treatment',    'completed', 'Primera sesión de blanqueamiento'),
    (v_org, v_maria, '2026-12-09 08:30-05', '2026-12-09 08:30-05', 30, 'consultation', 'completed', 'Valoración inicial'),
    (v_org, v_jorge, '2026-12-10 16:00-05', '2026-12-10 16:00-05', 30, 'emergency',    'completed', 'Dolor en molar inferior');

  -- Citas próximas, la de hoy y una cancelada
  insert into public.appointments (organization_id, patient_id, scheduled_at, ends_at, estimated_duration_minutes, appointment_type, status, notes)
  values
    (v_org, v_diego,    '2026-12-11 09:30-05', '2026-12-11 09:30-05', 30, 'consultation', 'confirmed', 'Revisión general'),
    (v_org, v_valentina,'2026-12-11 11:00-05', '2026-12-11 11:00-05', 45, 'consultation', 'scheduled', 'Primera consulta'),
    (v_org, v_maria,    '2026-12-11 15:00-05', '2026-12-11 15:00-05', 90, 'treatment',    'scheduled', 'Inicio de endodoncia'),
    (v_org, v_luis,     '2026-12-14 10:00-05', '2026-12-14 10:00-05', 60, 'followup',     'scheduled', 'Control de resina'),
    (v_org, v_ana,      '2026-12-15 14:00-05', '2026-12-15 14:00-05', 30, 'control',      'cancelled', 'Cancelada por el paciente');

  -- Facturas con pagos. El número INV-AAAA-NNN lo asigna el trigger.
  -- Factura 1: Ana, pagada en efectivo
  insert into public.invoices (organization_id, patient_id, subtotal, discount, total, services, invoice_date, payment_method)
  values (v_org, v_ana, 65, 0, 65,
          '[{"service":"Consulta general","qty":1,"unit_price":25,"subtotal":25},{"service":"Limpieza dental","qty":1,"unit_price":40,"subtotal":40}]',
          '2026-12-02 10:00-05', 'cash') returning id into v_inv;
  insert into public.payments (invoice_id, amount, payment_method, payment_date) values (v_inv, 65, 'cash', '2026-12-02 10:00-05');

  -- Factura 2: Luis, con descuento y pago parcial
  insert into public.invoices (organization_id, patient_id, subtotal, discount, total, services, invoice_date, due_date, payment_method)
  values (v_org, v_luis, 120, 10, 110,
          '[{"service":"Resina","qty":2,"unit_price":60,"subtotal":120}]',
          '2026-12-04 11:30-05', '2026-12-20', 'card') returning id into v_inv;
  insert into public.payments (invoice_id, amount, payment_method, payment_date) values (v_inv, 50, 'card', '2026-12-04 11:30-05');

  -- Factura 3: María, pendiente (endodoncia programada)
  insert into public.invoices (organization_id, patient_id, subtotal, discount, total, services, invoice_date, due_date)
  values (v_org, v_maria, 205, 25, 180,
          '[{"service":"Endodoncia","qty":1,"unit_price":180,"subtotal":180},{"service":"Consulta general","qty":1,"unit_price":25,"subtotal":25}]',
          '2026-12-09 09:00-05', '2026-12-30');

  -- Factura 4: Carlos, noviembre, pagada con tarjeta
  insert into public.invoices (organization_id, patient_id, subtotal, discount, total, services, invoice_date, payment_method)
  values (v_org, v_carlos, 40, 0, 40,
          '[{"service":"Limpieza dental","qty":1,"unit_price":40,"subtotal":40}]',
          '2026-11-18 10:00-05', 'card') returning id into v_inv;
  insert into public.payments (invoice_id, amount, payment_method, payment_date) values (v_inv, 40, 'card', '2026-11-18 10:15-05');

  -- Factura 5: Sofía, blanqueamiento con pago parcial por transferencia
  insert into public.invoices (organization_id, patient_id, subtotal, discount, total, services, invoice_date, due_date)
  values (v_org, v_sofia, 150, 0, 150,
          '[{"service":"Blanqueamiento","qty":1,"unit_price":150,"subtotal":150}]',
          '2026-12-08 12:00-05', '2026-12-22') returning id into v_inv;
  insert into public.payments (invoice_id, amount, payment_method, payment_date) values (v_inv, 100, 'transfer', '2026-12-08 12:00-05');

  -- Factura 6: Jorge, octubre, pagada en efectivo (para que el reporte tenga varios meses)
  insert into public.invoices (organization_id, patient_id, subtotal, discount, total, services, invoice_date, payment_method)
  values (v_org, v_jorge, 35, 0, 35,
          '[{"service":"Extracción simple","qty":1,"unit_price":35,"subtotal":35}]',
          '2026-10-21 16:00-05', 'cash') returning id into v_inv;
  insert into public.payments (invoice_id, amount, payment_method, payment_date) values (v_inv, 35, 'cash', '2026-10-21 16:20-05');

  raise notice 'Consultorio demo cargado: 8 pacientes, 11 citas, 6 facturas, 6 servicios.';
end $$;
