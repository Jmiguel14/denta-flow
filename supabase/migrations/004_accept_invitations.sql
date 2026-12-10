-- DentaFlow · 004 · Aceptación de invitaciones pendientes
-- Ejecutar después de 003_create_organization.sql.
-- Se llama al entrar al dashboard: convierte las invitaciones del email
-- del usuario autenticado en membresías. Es idempotente.

create or replace function public.accept_pending_invitations()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user  uuid := auth.uid();
  v_email text := lower(auth.jwt() ->> 'email');
  inv     record;
  v_count integer := 0;
begin
  if v_user is null or v_email is null then
    return 0;
  end if;

  for inv in
    select * from public.organization_invitations
     where lower(email) = v_email
       and accepted_at is null
  loop
    insert into public.organization_users
      (organization_id, user_id, role, can_manage_users, can_view_financial, can_edit_patients)
    values
      (inv.organization_id, v_user, inv.role, inv.can_manage_users, inv.can_view_financial, inv.can_edit_patients)
    on conflict (organization_id, user_id) do nothing;

    update public.organization_invitations
       set accepted_at = now()
     where id = inv.id;

    v_count := v_count + 1;
  end loop;

  return v_count;
end;
$$;

revoke execute on function public.accept_pending_invitations() from public, anon;
grant execute on function public.accept_pending_invitations() to authenticated;
