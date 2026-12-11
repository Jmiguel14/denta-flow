import { LogOut } from 'lucide-react';
import { SubmitButton } from '@/components/ui/submit-button';

export function SignOutButton() {
  return (
    <form action="/auth/signout" method="post">
      <SubmitButton variant="ghost" size="md" aria-label="Cerrar sesión">
        <LogOut className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">Cerrar sesión</span>
      </SubmitButton>
    </form>
  );
}
