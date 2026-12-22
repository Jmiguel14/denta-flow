import { DEMO_MESSAGE, WHATSAPP_NUMBER } from '@/lib/site';

// Error que lanza la base de datos cuando un plan no permite más pacientes o miembros.
// El detalle viaja en `hint` como "patients:20" o "members:0" (lugares disponibles).
export const PLAN_LIMIT_MESSAGE = 'plan_limit_reached';

export function isPlanLimitError(error: { code?: string; message?: string } | null | undefined): boolean {
  return error?.code === 'P0001' && error.message === PLAN_LIMIT_MESSAGE;
}

export function planLimitMessage(hint?: string | null): string {
  const [kind, raw] = (hint ?? '').split(':');
  const left = Number(raw ?? 0);
  if (kind === 'members') {
    return left > 0
      ? `Tu plan permite ${left} miembro(s) más. Pide una demo para ampliarlo.`
      : 'Llegaste al límite de miembros de tu plan. Pide una demo para ampliarlo.';
  }
  return left > 0
    ? `Tu plan permite ${left} paciente(s) más. Pide una demo para ampliarlo.`
    : 'Llegaste al límite de pacientes de tu plan. Pide una demo para ampliarlo.';
}

// Enlace de WhatsApp con el nombre del consultorio, para el aviso de límite.
export function planDemoUrl(orgName: string): string {
  const text = `${DEMO_MESSAGE} para ${orgName}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
