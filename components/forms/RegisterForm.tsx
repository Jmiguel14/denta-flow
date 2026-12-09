'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema, type RegisterInput } from '@/lib/auth/schemas';

export function RegisterForm() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterInput) => {
    setServerError(null);
    const redirectTo = `${window.location.origin}/auth/callback?next=/dashboard`;
    const { data, error } = await signUp(
      values.email,
      values.password,
      { full_name: values.fullName, organization_name: values.organizationName },
      redirectTo
    );

    if (error) {
      setServerError(error.message);
      return;
    }

    // Si el proyecto exige confirmar email, no hay sesión todavía.
    if (!data.session) {
      setCheckEmail(true);
      return;
    }

    router.replace('/dashboard');
    router.refresh();
  };

  if (checkEmail) {
    return (
      <p className="text-sm text-zinc-700" role="status">
        Te enviamos un correo para confirmar tu cuenta. Revísalo para continuar.
      </p>
    );
  }

  const field = (id: string, label: string, type = 'text', autoComplete?: string) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        className="rounded border border-zinc-300 px-3 py-2"
        {...register(id as keyof RegisterInput)}
      />
      {errors[id as keyof RegisterInput] && (
        <p className="text-sm text-red-600">{errors[id as keyof RegisterInput]?.message}</p>
      )}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {field('fullName', 'Tu nombre', 'text', 'name')}
      {field('organizationName', 'Nombre del consultorio')}
      {field('email', 'Email', 'email', 'email')}
      {field('password', 'Contraseña', 'password', 'new-password')}
      {field('confirmPassword', 'Confirmar contraseña', 'password', 'new-password')}

      {serverError && <p className="text-sm text-red-600" role="alert">{serverError}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
      >
        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </button>

      <p className="text-sm text-zinc-600">
        ¿Ya tienes cuenta?{' '}
        <Link href="/auth/login" className="underline">Inicia sesión</Link>
      </p>
    </form>
  );
}
