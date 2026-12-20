-- 010_patient_search.sql
-- Búsqueda de pacientes sin distinguir mayúsculas ni tildes, con índice trigram.
-- search_text guarda nombre, apellido y teléfono en minúsculas y sin tildes.

create schema if not exists extensions;
create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- unaccent() no es IMMUTABLE, y una columna generada lo necesita.
-- La forma de dos argumentos con el diccionario sí lo es.
create or replace function public.patient_search_normalize(input text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(extensions.unaccent('extensions.unaccent', coalesce(input, '')))
$$;

alter table public.patients
  add column search_text text generated always as (
    public.patient_search_normalize(
      coalesce(first_name, '') || ' ' || coalesce(last_name, '') || ' ' || coalesce(phone, '')
    )
  ) stored;

create index patients_search_text_trgm_idx
  on public.patients using gin (search_text extensions.gin_trgm_ops);
