-- Datos de prueba para medir la búsqueda (criterio 1.2 de patients-module).
-- Crea 500 pacientes ficticios con email @perf.test. Para borrarlos:
--   delete from public.patients where email like '%@perf.test';
--
-- Antes de ejecutar: reemplaza el UUID de org_id por el consultorio de prueba.

do $$
declare
  org_id uuid := '439b5430-4b3f-419f-8f14-9a1899902485'; -- Consultorio Demo
  nombres text[] := array['Ana','Luis','María','Carlos','Sofía','Jorge','Valentina','Diego','José','Andrés','Mónica','Iván','Nicolás','Lucía','Rocío','Ángel'];
  apellidos text[] := array['Torres','Mora','Vélez','Paredes','Andrade','Salazar','Cedeño','Ortiz','Pérez','Muñoz','Núñez','Zambrano','Peñafiel','Bravo','Ycaza','Loor'];
begin
  if exists (select 1 from public.patients where organization_id = org_id and email like '%@perf.test') then
    raise notice 'Ya existen pacientes de prueba; no se insertó nada.';
    return;
  end if;

  insert into public.patients (organization_id, first_name, last_name, phone, email, document_type)
  select
    org_id,
    nombres[1 + (g % array_length(nombres, 1))],
    apellidos[1 + ((g * 7) % array_length(apellidos, 1))],
    '09' || lpad((10000000 + g * 9973 % 89999999)::text, 8, '0'),
    'perf' || g || '@perf.test',
    'sin_documento'
  from generate_series(1, 500) as g;
end $$;

select count(*) as pacientes_de_prueba from public.patients where email like '%@perf.test';
