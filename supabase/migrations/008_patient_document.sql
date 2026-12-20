-- 008_patient_document.sql
-- Documento de identidad del paciente: cédula, pasaporte o sin documento.
-- La validación del dígito verificador de la cédula vive en la aplicación
-- (lib/patients/document.ts); aquí solo se garantiza el formato.

alter table public.patients
  add column document_type varchar(20) not null default 'sin_documento'
    check (document_type in ('cedula', 'pasaporte', 'sin_documento')),
  add column document_number varchar(20),
  add constraint patients_document_check check (
    (document_type = 'sin_documento' and document_number is null)
    or (document_type = 'cedula' and document_number ~ '^[0-9]{10}$')
    or (document_type = 'pasaporte' and document_number ~ '^[A-Z0-9]{5,20}$')
  );

-- Un mismo documento no puede repetirse dentro de un consultorio.
create unique index patients_org_document_uidx
  on public.patients (organization_id, document_type, document_number)
  where document_number is not null;
