// Documento de identidad del paciente. Regla única para formulario e importador.

export const DOCUMENT_TYPES = ['cedula', 'pasaporte', 'sin_documento'] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

const CEDULA_COEFFICIENTS = [2, 1, 2, 1, 2, 1, 2, 1, 2];
const PASSPORT_RE = /^[A-Za-z0-9]{5,20}$/;

// Devuelve el motivo del error, o null si la cédula es válida.
export function validateCedula(value: string): string | null {
  if (!/^\d{10}$/.test(value)) return 'La cédula debe tener 10 dígitos';

  const province = Number(value.slice(0, 2));
  // 01 a 24 son provincias; 30 es para ecuatorianos en el exterior.
  if (!((province >= 1 && province <= 24) || province === 30)) return 'Código de provincia inválido';

  // Tercer dígito menor que 6: persona natural.
  if (Number(value[2]) >= 6) return 'La cédula no corresponde a una persona natural';

  let sum = 0;
  for (let i = 0; i < CEDULA_COEFFICIENTS.length; i++) {
    let product = Number(value[i]) * CEDULA_COEFFICIENTS[i];
    if (product > 9) product -= 9;
    sum += product;
  }
  const verifier = (10 - (sum % 10)) % 10;
  if (verifier !== Number(value[9])) return 'La cédula no es válida (dígito verificador)';

  return null;
}

// Devuelve el motivo del error, o null si el pasaporte tiene formato válido.
export function validatePassport(value: string): string | null {
  return PASSPORT_RE.test(value) ? null : 'El pasaporte debe tener entre 5 y 20 letras o números';
}

// Valida tipo y número juntos. El número llega ya sin espacios; sin documento no lleva número.
export function validateDocument(type: DocumentType, number: string | null): string | null {
  if (type === 'sin_documento') return number ? 'Sin documento no debe tener número' : null;
  if (!number) return type === 'cedula' ? 'Indica la cédula' : 'Indica el número de pasaporte';
  if (type === 'cedula') return validateCedula(number);
  return validatePassport(number);
}

// El pasaporte se guarda en mayúsculas para que la unicidad no dependa de cómo se escribió.
export function normalizeDocumentNumber(type: DocumentType, number: string | null): string | null {
  if (type === 'sin_documento' || !number) return null;
  const cleaned = number.replace(/\s+/g, '');
  return type === 'pasaporte' ? cleaned.toUpperCase() : cleaned;
}
