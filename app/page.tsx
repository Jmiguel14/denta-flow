import type { Metadata } from 'next';
import Link from 'next/link';
import { PublicShell } from '@/components/marketing/PublicShell';
import { CONTACT_EMAIL, DEMO_MESSAGE, SITE_NAME, SITE_URL, WHATSAPP_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Agenda, pacientes y cobros para tu consultorio odontológico',
  description:
    'DentaFlow organiza la agenda, los pacientes y los cobros de tu consultorio odontológico. Empieza gratis e importa tus pacientes desde un archivo CSV.',
  alternates: { canonical: '/' },
};

const FEATURES = [
  { title: 'Agenda semanal y diaria', text: 'Citas por paciente, fecha, hora y duración. Las citas que se solapan no se guardan.' },
  { title: 'Pacientes con su historial', text: 'Última visita, saldo pendiente, historial cronológico y planes de tratamiento.' },
  { title: 'Importación desde CSV', text: 'Descargas la plantilla, revisas una vista previa con los errores por fila y confirmas. Si algo sale mal, deshaces la importación.' },
  { title: 'Cobros y saldos', text: 'Pagos parciales, saldo pendiente en tiempo real y catálogo de servicios con precio.' },
  { title: 'Reportes', text: 'Lo cobrado, lo pendiente y la actividad del consultorio por mes.' },
  { title: 'Equipo con permisos', text: 'Invita a recepción o a otros dentistas y decide quién edita pacientes o ve finanzas.' },
];

const FAQ = [
  {
    q: '¿Cómo empiezo?',
    a: 'Creas tu cuenta gratis, creas tu consultorio y sigues la lista de primeros pasos del panel.',
  },
  {
    q: '¿Cómo importo mis pacientes?',
    a: 'Descargas la plantilla, llenas tu lista en Excel o Google Sheets, la subes y revisas la vista previa. Solo se importan las filas válidas, y la importación completa se puede deshacer.',
  },
  {
    q: '¿Qué incluye el plan gratis?',
    a: 'Agenda, cobros y reportes sin límite. Hasta 100 pacientes y 2 miembros del equipo.',
  },
  {
    q: '¿Cómo contrato un plan superior?',
    a: 'Pides una demo por WhatsApp. Te mostramos el sistema y acordamos un plan a medida para tu consultorio. Los pagos no se hacen dentro de la aplicación.',
  },
  {
    q: '¿Qué pasa con los datos de mis pacientes?',
    a: 'Cada consultorio tiene sus datos separados y solo los ven sus miembros con permiso. Puedes leer la política de privacidad para ver el detalle.',
  },
  {
    q: '¿Funciona en el celular?',
    a: 'Sí. El panel se adapta a la pantalla del teléfono, incluida la agenda y la lista de pacientes.',
  },
];

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE_NAME,
  url: SITE_URL,
  description: metadata.description,
  applicationCategory: 'HealthApplication',
  operatingSystem: 'Web',
  inLanguage: 'es',
  offers: [
    { '@type': 'Offer', name: 'Plan gratis', price: '0', priceCurrency: 'USD' },
    { '@type': 'Offer', name: 'Plan a medida', description: 'Precio acordado en demo' },
  ],
};

export default function Home() {
  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <section className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-16 pt-14 sm:px-6 sm:pt-20"
        style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
      >
        <p className="text-sm font-medium uppercase tracking-wide text-brand">Para consultorios odontológicos</p>
        <h1 className="max-w-3xl text-3xl font-semibold text-balance sm:text-5xl">
          La agenda, los pacientes y los cobros de tu consultorio en un solo lugar.
        </h1>
        <p className="max-w-2xl text-base text-muted sm:text-lg">
          Empieza gratis: crea tu cuenta, importa tus pacientes desde una planilla y ten tu agenda lista el mismo día.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/auth/register"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-brand px-6 font-medium text-brand-fg transition-colors hover:bg-brand-hover"
          >
            Crear cuenta gratis
          </Link>
          <a
            href={WHATSAPP_URL}
            className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-surface px-6 font-medium text-fg transition-colors hover:bg-surface-2"
          >
            Pedir demo por WhatsApp
          </a>
        </div>
      </section>

      <section aria-label="Video demo" className="mx-auto max-w-5xl px-4 pb-16 sm:px-6"
        style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
      >
        <div className="flex aspect-video w-full max-w-full items-center justify-center rounded-2xl border border-border bg-surface-2 text-center">
          <div className="flex flex-col items-center gap-2 p-6">
            <p className="font-medium">Video demo próximamente</p>
            <p className="text-sm text-muted">Mientras tanto, pide una demo por WhatsApp.</p>
          </div>
        </div>
      </section>

      <section id="funciones" className="mx-auto max-w-5xl scroll-mt-20 px-4 pb-16 sm:px-6"
        style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
      >
        <h2 className="text-2xl font-semibold text-balance sm:text-3xl">Todo lo que usa un consultorio, sin hojas de cálculo</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="min-w-0 rounded-2xl border border-border bg-surface p-5">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6"
        style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-xl font-semibold">Plan gratis</h2>
            <p className="mt-2 text-sm text-muted">Agenda, cobros y reportes sin límite. Hasta 100 pacientes y 2 miembros del equipo.</p>
            <Link href="/auth/register" className="mt-5 inline-flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-medium text-brand-fg hover:bg-brand-hover">
              Crear cuenta gratis
            </Link>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-xl font-semibold">Planes a medida</h2>
            <p className="mt-2 text-sm text-muted">Para consultorios que necesitan más pacientes, más miembros o funciones adicionales. Lo acordamos después de una demo.</p>
            <a href={WHATSAPP_URL} className="mt-5 inline-flex h-11 items-center rounded-xl border border-border px-5 text-sm font-medium hover:bg-surface-2">
              Pedir demo
            </a>
          </div>
        </div>
      </section>

      <section id="preguntas" className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-16 sm:px-6"
        style={{ paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))', paddingRight: 'max(16px, env(safe-area-inset-right, 0px))' }}
      >
        <h2 className="text-2xl font-semibold sm:text-3xl">Preguntas frecuentes</h2>
        <div className="mt-6 flex flex-col divide-y divide-border rounded-2xl border border-border bg-surface">
          {FAQ.map((item) => (
            <details key={item.q} className="group p-5">
              <summary className="cursor-pointer list-none font-medium">{item.q}</summary>
              <p className="mt-3 text-sm text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">
          ¿Otra pregunta? Escríbenos a{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-fg underline underline-offset-4">{CONTACT_EMAIL}</a>{' '}
          o por <a href={`${WHATSAPP_URL}`} className="text-fg underline underline-offset-4">WhatsApp</a> con el mensaje &ldquo;{DEMO_MESSAGE}&rdquo;.
        </p>
      </section>
    </PublicShell>
  );
}
