-- DentaFlow · 003 · Creación atómica de consultorios
-- Ejecutar después de 002_rls_policies.sql.

create or replace function public.create_organization(p_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_org  uuid;
begin
  if v_user is null then
    raise exception 'No autenticado' using errcode = '42501';
  end if;

  if char_length(trim(p_name)) < 2 then
    raise exception 'Nombre de consultorio inválido' using errcode = '22023';
  end if;

  -- Ambas inserciones van en la misma transacción: si una falla, no queda nada a medias.
  insert into public.organizations (name, owner_id)
  values (trim(p_name), v_user)
  returning id into v_org;

  insert into public.organization_users
    (organization_id, user_id, role, can_manage_users, can_view_financial, can_edit_patients)
  values
    (v_org, v_user, 'admin', true, true, true);

  return v_org;
end;
$$;

revoke execute on function public.create_organization(text) from public, anon;
grant execute on function public.create_organization(text) to authenticated;
