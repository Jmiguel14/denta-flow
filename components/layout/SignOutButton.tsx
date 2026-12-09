export function SignOutButton() {
  return (
    <form action="/auth/signout" method="post">
      <button type="submit" className="rounded border border-zinc-300 px-4 py-2">
        Cerrar sesión
      </button>
    </form>
  );
}
