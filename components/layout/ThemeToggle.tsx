'use client';

import { useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

type Mode = 'system' | 'light' | 'dark';
const MODES: { value: Mode; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'dark', label: 'Oscuro', Icon: Moon },
  { value: 'system', label: 'Sistema', Icon: Monitor },
];

function readStoredMode(): Mode {
  try {
    const t = localStorage.getItem('theme');
    return t === 'light' || t === 'dark' ? t : 'system';
  } catch {
    return 'system';
  }
}

const CHANGE_EVENT = 'dentaflow-theme';

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

// Sin preferencia, el atributo se quita y la página sigue al sistema operativo.
function applyMode(mode: Mode) {
  if (mode === 'system') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', mode);
  try {
    if (mode === 'system') localStorage.removeItem('theme');
    else localStorage.setItem('theme', mode);
  } catch {
    // Almacenamiento bloqueado: el cambio aplica solo a esta carga.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function ThemeToggle() {
  // En el servidor se muestra "Sistema"; en el cliente se lee la preferencia real.
  const mode = useSyncExternalStore<Mode>(subscribe, readStoredMode, () => 'system');

  return (
    <div role="radiogroup" aria-label="Tema" className="inline-flex rounded-xl border border-border bg-surface p-0.5">
      {MODES.map(({ value, label, Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`Tema ${label.toLowerCase()}`}
            title={`Tema ${label.toLowerCase()}`}
            onClick={() => applyMode(value)}
            className={cn(
              'inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-muted transition-colors duration-150 hover:text-fg md:h-8 md:w-8',
              active && 'bg-brand-soft text-brand'
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
