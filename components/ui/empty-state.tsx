import * as React from 'react';
import { cn } from '@/lib/utils';

// Estado vacío con una acción clara: nombra qué aparecerá y cómo empezar.
export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-10 text-center', className)}>
      {icon && <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">{icon}</div>}
      <p className="font-semibold text-fg">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action}
    </div>
  );
}
