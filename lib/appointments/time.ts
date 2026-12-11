// Zona horaria del consultorio. Las fechas de pared (día y hora) se interpretan aquí,
// no en la zona del navegador ni del servidor, para que la agenda sea la misma en todos lados.
export const CLINIC_TZ = 'America/Guayaquil';

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^\d{2}:\d{2}$/;

function tzOffsetMs(instant: number, tz: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(instant));
  const v = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(v('year'), v('month') - 1, v('day'), v('hour'), v('minute'), v('second'));
  return asUtc - Math.floor(instant / 1000) * 1000;
}

// Fecha YYYY-MM-DD y hora HH:mm de pared en la zona indicada -> instante UTC.
export function zonedToInstant(date: string, time: string, tz = CLINIC_TZ): Date {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const wall = Date.UTC(y, m - 1, d, hh, mm);
  const first = wall - tzOffsetMs(wall, tz);
  // Segunda pasada: el desfase puede cambiar cerca de un cambio de horario.
  return new Date(wall - tzOffsetMs(first, tz));
}

export function isValidDate(value: string | undefined): value is string {
  if (!value || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function addDays(date: string, n: number) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d) + n * 86_400_000).toISOString().slice(0, 10);
}

// Lunes de la semana que contiene la fecha.
export function startOfWeek(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return addDays(date, -((dow + 6) % 7));
}

// Fecha YYYY-MM-DD de un instante, vista desde la zona del consultorio.
export function localDateKey(instant: Date, tz = CLINIC_TZ) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}

// Hora HH:mm de un instante, en la zona del consultorio.
export function localTime(instant: Date, tz = CLINIC_TZ) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(instant);
}

export function formatDayLabel(date: string) {
  const label = new Intl.DateTimeFormat('es', {
    timeZone: CLINIC_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(zonedToInstant(date, '12:00'));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function todayInClinic() {
  return localDateKey(new Date());
}
