import Link from 'next/link';
import { CheckCircle2, Circle, Upload } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export type FirstStep = {
  key: string;
  title: string;
  text: string;
  href: string;
  done: boolean;
  Icon: typeof Upload;
};

// Lista de primeros pasos para un consultorio nuevo. Se oculta cuando todos están hechos.
export function FirstSteps({ steps }: { steps: FirstStep[] }) {
  if (steps.length === 0 || steps.every((s) => s.done)) return null;

  return (
    <Card>
      <CardHeader>
        <h2 className="text-lg font-semibold text-fg">Primeros pasos</h2>
        <p className="text-sm text-muted">Con esto tu consultorio queda listo para usar.</p>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-3">
          {steps.map(({ key, title, text, href, done, Icon }) => (
            <li key={key} className="min-w-0">
              <Link href={href} className="flex items-center gap-4 rounded-xl p-2 transition-colors hover:bg-surface-2">
                {done ? (
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-brand" aria-label="Completado" />
                ) : (
                  <Circle className="h-6 w-6 shrink-0 text-muted" aria-label="Pendiente" />
                )}
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={done ? 'block font-medium text-muted line-through' : 'block font-medium text-fg'}>{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

