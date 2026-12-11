import * as React from 'react';
import { cn } from '@/lib/utils';

// Texto de 16 px en móvil: evita el zoom automático de iOS al enfocar.
const controlBase =
  'w-full min-w-0 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base text-fg placeholder:text-muted transition-[border-color,box-shadow] duration-150 md:text-sm hover:border-muted focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand-soft disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-danger-soft';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(controlBase, 'min-h-11 md:min-h-10', className)} {...props} />;
  }
);

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return <textarea ref={ref} className={cn(controlBase, 'resize-y', className)} {...props} />;
  }
);

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, ...props }, ref) {
    return <select ref={ref} className={cn(controlBase, 'min-h-11 md:min-h-10 pr-9 appearance-auto', className)} {...props} />;
  }
);
