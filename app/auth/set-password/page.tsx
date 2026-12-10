'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createClient } from '@/lib/supabase/client';
import { safeNextPath } from '@/lib/auth/redirect';
import { setPasswordSchema, type SetPasswordInput } from '@/lib/auth/schemas';

// Un invitado entra por el enlace del correo sin contraseña: aquí la define.
export default function SetPasswordPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordInput>({ resolver: zodResolver(setPasswordSchema) });

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!data.user) {
          window.location.replace('/auth/login');
        } else if (data.user.user_metadata?.password_set) {
          // Ya definió su contraseña (p. ej. abrió el enlace otra vez): no la vuelve a pedir.
          window.location.replace(safeNextPath(new URLSearchParams(window.location.search).get('next')));
        } else {
          setChecked(true);
        }
      });
  }, []);

  const onSubmit = async (values: SetPasswordInput) => {
    setServerError(null);
    const { error } = await createClient().auth.updateUser({
      password: values.password,
      data: { password_set: true },
    });
    if (error) {
      setServerError('No se pudo guardar la contraseña. Intenta de nuevo.');
      return;
    }
    const next = safeNextPath(new URLSearchParams(window.location.search).get('next'));
    window.location.replace(next);
  };

  if (!checked) return <p className="p-6">Cargando…</p>;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">Crea tu contraseña</h1>
      <p className="text-zinc-700">Así podrás iniciar sesión después con tu email.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <div className="flex flex-col gap-1">
          <label htmlFor="password" className="text-sm font-medium">Contraseña</label>
          <input id="password" type="password" autoComplete="new-password" className="rounded border border-zinc-300 px-3 py-2" {...register('password')} />
          {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="confirmPassword" className="text-sm font-medium">Confirmar contraseña</label>
          <input id="confirmPassword" type="password" autoComplete="new-password" className="rounded border border-zinc-300 px-3 py-2" {...register('confirmPassword')} />
          {errors.confirmPassword && <p className="text-sm text-red-600">{errors.confirmPassword.message}</p>}
        </div>
        {serverError && <p className="text-sm text-red-600" role="alert">{serverError}</p>}
        <button type="submit" disabled={isSubmitting} className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50">
          {isSubmitting ? 'Guardando…' : 'Guardar contraseña'}
        </button>
      </form>
    </main>
  );
}
