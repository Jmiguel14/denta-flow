'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createClient } from '@/lib/supabase/client';
import { safeNextPath } from '@/lib/auth/redirect';
import { setPasswordSchema, type SetPasswordInput } from '@/lib/auth/schemas';
import { AuthShell } from '@/components/layout/AuthShell';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';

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

  if (!checked) {
    return <p className="p-6 text-sm text-muted">Cargando…</p>;
  }

  return (
    <AuthShell title="Crea tu contraseña" subtitle="Así podrás iniciar sesión después con tu email.">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Field label="Contraseña" htmlFor="password" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')} />
        </Field>
        <Field label="Confirmar contraseña" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <Input id="confirmPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
        </Field>
        {serverError && <Toast tone="error">{serverError}</Toast>}
        <Button type="submit" disabled={isSubmitting} className="mt-1 w-full">
          {isSubmitting ? 'Guardando…' : 'Guardar contraseña'}
        </Button>
      </form>
    </AuthShell>
  );
}
