import { RegisterForm } from '@/components/forms/RegisterForm';
import { AuthShell } from '@/components/layout/AuthShell';

export default function RegisterPage() {
  return (
    <AuthShell title="Crear cuenta" subtitle="Configura tu consultorio en unos minutos">
      <RegisterForm />
    </AuthShell>
  );
}
