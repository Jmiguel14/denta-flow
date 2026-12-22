import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';
import { CONTACT_EMAIL, OPERATOR_NAME, WHATSAPP_DISPLAY } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description: 'Cómo DentaFlow trata los datos de cuentas de consultorios y de sus pacientes.',
  alternates: { canonical: '/privacidad' },
};

export default function PrivacidadPage() {
  return (
    <LegalPage title="Política de privacidad">
      <h2>1. Responsable</h2>
      <p>
        DentaFlow es operado por {OPERATOR_NAME}, persona natural sin RUC. Para cualquier consulta sobre datos personales,
        escribe a <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> o por WhatsApp al {WHATSAPP_DISPLAY}.
      </p>

      <h2>2. Qué datos recogemos</h2>
      <ul>
        <li><strong>De tu cuenta:</strong> correo electrónico, nombre y contraseña (esta última la guarda el servicio de autenticación, no DentaFlow en texto legible).</li>
        <li><strong>Del consultorio:</strong> nombre, teléfono, correo, dirección, ciudad y zona horaria.</li>
        <li><strong>De los pacientes:</strong> los que el consultorio carga en la aplicación, por ejemplo nombre, documento de identidad, teléfono, correo, fecha de nacimiento, alergias, notas médicas, citas, tratamientos y pagos.</li>
        <li><strong>Técnicos:</strong> registros de cambios y de acceso necesarios para la seguridad y la auditoría de la aplicación.</li>
      </ul>

      <h2>3. Papel de cada parte</h2>
      <p>
        Para los datos de pacientes, el consultorio es el responsable del tratamiento: decide qué registra y para qué. DentaFlow actúa
        como encargado y solo los trata para prestar el servicio, según las instrucciones del consultorio.
      </p>
      <p>
        Los datos de salud son de categoría especial. El consultorio debe contar con la base legal y con el consentimiento que
        corresponda antes de cargarlos en DentaFlow.
      </p>

      <h2>4. Finalidades</h2>
      <ul>
        <li>Crear y mantener tu cuenta y tu consultorio.</li>
        <li>Permitir la agenda, la gestión de pacientes, los cobros y los reportes.</li>
        <li>Mantener la seguridad, prevenir accesos indebidos y responder a incidentes.</li>
        <li>Atender solicitudes de soporte y de demo.</li>
      </ul>

      <h2>5. Proveedores</h2>
      <p>
        Usamos servicios de terceros para operar DentaFlow: Supabase (base de datos y autenticación) y Vercel (alojamiento de la
        aplicación). Los datos se almacenan en la región de Estados Unidos (este, us-east-1). No vendemos datos personales.
      </p>

      <h2>6. Separación de datos</h2>
      <p>
        Los datos de cada consultorio están separados de los demás. Solo ven los datos los miembros del consultorio que tienen
        permiso para hacerlo, y la base de datos aplica esa restricción.
      </p>

      <h2>7. Conservación</h2>
      <p>
        Conservamos los datos mientras la cuenta esté activa o mientras el consultorio los necesite para cumplir sus obligaciones.
        Al cerrar una cuenta, eliminamos los datos de la aplicación salvo los que debamos conservar por ley.
      </p>

      <h2>8. Tus derechos</h2>
      <p>
        De acuerdo con la Ley Orgánica de Protección de Datos Personales del Ecuador, puedes pedir acceso, rectificación, eliminación,
        oposición y portabilidad de tus datos. Si los datos son de un paciente, la solicitud la atiende el consultorio como responsable,
        y nosotros lo apoyamos.
      </p>

      <h2>9. Seguridad</h2>
      <p>
        Usamos conexiones cifradas, control de acceso por consultorio y permisos por miembro. Ningún sistema es completamente seguro,
        por eso te pedimos usar una contraseña propia y no compartir tu cuenta.
      </p>

      <h2>10. Cambios</h2>
      <p>
        Si cambiamos esta política, actualizaremos la fecha de la parte superior y, cuando el cambio sea importante, te avisaremos
        por correo.
      </p>
    </LegalPage>
  );
}
