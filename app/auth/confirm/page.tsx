'use client';

import { AuthShell } from '@/components/layout/AuthShell';
import { Button } from '@/components/ui/button';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { safeNextPath } from '@/lib/auth/redirect';

type Tokens = { accessToken: string; refreshToken: string };
type Conflict = { current: string; invited: string };

// Email que viene en el token (solo para mostrar; setSession lo verifica).
function emailFromJwt(token: string): string | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    return typeof payload.email === 'string' ? payload.email.toLowerCase() : null;
  } catch {
    return null;
  }
}

// Crea la sesión con los tokens del enlace y redirige. Devuelve false si falla.
async function completeSession(tokens: Tokens): Promise<boolean> {
  const params = new URLSearchParams(window.location.search);
  const next = safeNextPath(params.get('next'));
  const hashType = new URLSearchParams(window.location.hash.slice(1)).get('type');
  const isInvite = params.get('flow') === 'invite' || hashType === 'invite';

  const { error } = await createClient().auth.setSession({
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  });
  if (error) return false;

  // Invitados nuevos no tienen contraseña: se les pide definirla antes de seguir.
  window.location.replace(isInvite ? `/auth/set-password?next=${encodeURIComponent(next)}` : next);
  return true;
}

// Recibe los tokens del enlace de invitación (#access_token=...) y crea la sesión.
export default function ConfirmPage() {
  const tokensRef = useRef<Tokens | null>(null);
  const [conflict, setConflict] = useState<Conflict | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const accessToken = hash.get('access_token');
    const refreshToken = hash.get('refresh_token');
    if (!accessToken || !refreshToken) {
      window.location.replace('/auth/login?error=callback');
      return;
    }

    const tokens = { accessToken, refreshToken };
    tokensRef.current = tokens;
    const invitedEmail = emailFromJwt(accessToken);

    createClient()
      .auth.getUser()
      .then(async ({ data }) => {
        const currentEmail = data.user?.email?.toLowerCase() ?? null;
        if (currentEmail && invitedEmail && currentEmail !== invitedEmail) {
          // Hay otra sesión abierta: no se cambia de cuenta sin que el usuario lo decida.
          setConflict({ current: currentEmail, invited: invitedEmail });
          return;
        }
        if (!(await completeSession(tokens))) setFailed(true);
      });
  }, []);

  const switchAccount = async () => {
    const tokens = tokensRef.current;
    if (!tokens) return;
    await createClient().auth.signOut();
    setConflict(null);
    if (!(await completeSession(tokens))) setFailed(true);
  };

  if (failed) {
    return (
      <AuthShell title="No pudimos abrir tu acceso" subtitle="El enlace no funcionó.">
        <p className="text-sm text-muted">Pide una nueva invitación a quien administra el consultorio.</p>
      </AuthShell>
    );
  }

  if (conflict) {
    return (
      <AuthShell title="Ya tienes una sesión abierta" subtitle={`Estás conectado como ${conflict.current}.`}>
        <div className="flex flex-col gap-3">
          <p className="text-sm text-muted">
            La invitación es para <strong className="font-semibold text-fg">{conflict.invited}</strong>. Elige con qué cuenta continuar.
          </p>
          <Button onClick={switchAccount} className="w-full">
            Entrar con {conflict.invited}
          </Button>
          <Button variant="secondary" onClick={() => window.location.replace('/dashboard')} className="w-full">
            Seguir con {conflict.current}
          </Button>
          <p className="text-xs text-muted">
            Si sigues con {conflict.current}, la invitación queda pendiente para {conflict.invited}.
          </p>
        </div>
      </AuthShell>
    );
  }

  return <p className="p-6 text-sm text-muted">Confirmando tu acceso…</p>;
}
