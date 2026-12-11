'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema, type RegisterInput } from '@/lib/auth/schemas';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';

const FIELDS: { name: keyof RegisterInput; label: string; type?: string; autoComplete?: string }[] = [
  { name: 'fullName', label: 'Tu nombre', autoComplete: 'name' },
  { name: 'organizationName', label: 'Nombre del consultorio' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Contraseña', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Confirmar contraseña', type: 'password', autoComplete: 'new-password' },
];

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
    return <Toast tone="success">Te enviamos un correo para confirmar tu cuenta. Revísalo para continuar.</Toast>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {FIELDS.map(({ name, label, type, autoComplete }) => (
        <Field key={name} label={label} htmlFor={name} error={errors[name]?.message}>
          <Input id={name} type={type ?? 'text'} autoComplete={autoComplete} aria-invalid={!!errors[name]} {...register(name)} />
        </Field>
      ))}

      {serverError && <Toast tone="error">{serverError}</Toast>}

      <Button type="submit" disabled={isSubmitting} className="mt-1 w-full">
        {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>

      <p className="text-center text-sm text-muted">
        ¿Ya tienes cuenta?{' '}
        <Link href="/auth/login" className="font-medium text-brand underline-offset-4 hover:underline">Inicia sesión</Link>
      </p>
    </form>
  );
}
