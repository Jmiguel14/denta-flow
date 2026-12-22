import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';
import { CONTACT_EMAIL, OPERATOR_NAME, WHATSAPP_DISPLAY } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Términos de uso',
  description: 'Condiciones para usar DentaFlow, el plan gratis y la contratación de planes a medida.',
  alternates: { canonical: '/terminos' },
};

export default function TerminosPage() {
  return (
    <LegalPage title="Términos de uso">
      <h2>1. Qué es DentaFlow</h2>
      <p>
        DentaFlow es una aplicación web para gestionar la agenda, los pacientes y los cobros de un consultorio odontológico. La opera
        {' '}{OPERATOR_NAME}, persona natural sin RUC.
      </p>

      <h2>2. Cuenta y consultorio</h2>
      <ul>
        <li>Para usar DentaFlow necesitas una cuenta. Eres responsable de tu contraseña y de la actividad que se haga con tu cuenta.</li>
        <li>Quien crea un consultorio se convierte en su dueño y puede invitar a otros miembros, con los permisos que elija.</li>
        <li>La información que das debe ser verdadera y estar actualizada.</li>
      </ul>

      <h2>3. Plan gratis y límites</h2>
      <p>
        El plan gratis incluye agenda, cobros y reportes sin límite, hasta 100 pacientes activos y 2 miembros en el equipo. Cuando un
        consultorio llega a estos límites, la aplicación no permite crear más pacientes ni agregar más miembros hasta que contrate un
        plan superior. Los datos existentes no se borran.
      </p>

      <h2>4. Planes a medida</h2>
      <p>
        Los planes superiores se contratan después de una demo. El precio y las funciones se acuerdan con cada consultorio, por
        escrito o por WhatsApp. DentaFlow no procesa pagos dentro de la aplicación.
      </p>

      <h2>5. Responsabilidad del consultorio</h2>
      <ul>
        <li>El consultorio es responsable de los datos que carga, de tener la base legal para tratarlos y de obtener el consentimiento de sus pacientes cuando corresponda.</li>
        <li>El consultorio debe usar la aplicación para su actividad profesional y no cargar datos de personas sin relación con el servicio.</li>
        <li>La información clínica y las decisiones de atención son responsabilidad exclusiva del profesional de salud.</li>
      </ul>

      <h2>6. Disponibilidad</h2>
      <p>
        Hacemos lo razonable para que DentaFlow esté disponible y funcione bien, pero puede haber interrupciones por mantenimiento o
        por fallas de terceros. No garantizamos que el servicio esté libre de errores.
      </p>

      <h2>7. Uso indebido y suspensión</h2>
      <p>
        Podemos suspender una cuenta que use el servicio para actividades ilegales, para atacar la aplicación o para acceder a datos de
        otros consultorios. Antes de suspender, avisaremos por el correo de contacto de la cuenta, salvo que haya un riesgo urgente.
      </p>

      <h2>8. Término del servicio</h2>
      <p>
        Puedes dejar de usar DentaFlow en cualquier momento. Podemos terminar el servicio con aviso previo razonable, y en ese caso
        coordinaremos con el consultorio la forma de conservar o eliminar sus datos.
      </p>

      <h2>9. Propiedad</h2>
      <p>
        El software, la marca y el diseño de DentaFlow son de su operador. Los datos de pacientes y del consultorio pertenecen al
        consultorio.
      </p>

      <h2>10. Ley aplicable y contacto</h2>
      <p>
        Estos términos se rigen por las leyes de Ecuador. Para cualquier consulta, escribe a{' '}
        <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> o por WhatsApp al {WHATSAPP_DISPLAY}.
      </p>

      <h2>11. Cambios</h2>
      <p>
        Podemos actualizar estos términos. Si el cambio es importante, avisaremos con anticipación por el correo de la cuenta.
      </p>
    </LegalPage>
  );
}
