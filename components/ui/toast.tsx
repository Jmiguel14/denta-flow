import * as React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tone = 'success' | 'error' | 'info';

const tones: Record<Tone, { cls: string; Icon: typeof Info }> = {
  success: { cls: 'border-ok/30 text-ok', Icon: CheckCircle2 },
  error: { cls: 'border-danger/30 text-danger', Icon: AlertCircle },
  info: { cls: 'border-brand/30 text-brand', Icon: Info },
};

// Aviso no intrusivo. role="status" lo anuncia a lectores de pantalla sin mover el foco.
export function Toast({ tone = 'info', children, className }: { tone?: Tone; children: React.ReactNode; className?: string }) {
  const { cls, Icon } = tones[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-2.5 rounded-xl border bg-surface p-3 text-sm text-fg shadow-soft', cls, className)}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </div>
  );
}
