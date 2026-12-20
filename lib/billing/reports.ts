import type { SupabaseClient } from '@supabase/supabase-js';
import { CLINIC_TZ, addDays, localDateKey, zonedToInstant } from '@/lib/appointments/time';
import { APPOINTMENT_STATUSES, type AppointmentStatus } from '@/lib/appointments/schema';

export type MonthRow = { month: string; invoiced: number; collected: number };

export type FinancialReport = {
  months: MonthRow[];
  totals: { invoiced: number; collected: number };
  appointmentsByStatus: Record<AppointmentStatus, number>;
  newPatients: number;
};

// Meses "AAAA-MM" entre dos fechas inclusive.
function monthKeys(fromDate: string, toDate: string) {
  const keys: string[] = [];
  let [y, m] = fromDate.slice(0, 7).split('-').map(Number);
  const [endY, endM] = toDate.slice(0, 7).split('-').map(Number);
  while (y < endY || (y === endY && m <= endM)) {
    keys.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return keys;
}

export function monthLabel(key: string) {
  const [y, m] = key.split('-').map(Number);
  const label = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('es-EC', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  // Solo la primera letra en mayúscula ("Diciembre de 2026"), sin capitalizar cada palabra.
  return label.charAt(0).toUpperCase() + label.slice(1);
}

// Reporte del rango [fromDate, toDate] (fechas AAAA-MM-DD, incluidas), en la zona del consultorio.
// Facturado = total de facturas por fecha de emisión; cobrado = pagos por fecha de pago.
// Se suma en centavos para que los totales cuadren exactamente.
export async function getFinancialReport(
  supabase: SupabaseClient,
  orgId: string,
  fromDate: string,
  toDate: string
): Promise<FinancialReport> {
  const fromIso = zonedToInstant(fromDate, '00:00', CLINIC_TZ).toISOString();
  const toIso = zonedToInstant(addDays(toDate, 1), '00:00', CLINIC_TZ).toISOString();

  const [invoices, payments, appointments, patients] = await Promise.all([
    supabase
      .from('invoices')
      .select('invoice_date, total')
      .eq('organization_id', orgId)
      .gte('invoice_date', fromIso)
      .lt('invoice_date', toIso),
    supabase
      .from('payments')
      .select('amount, payment_date, invoices!inner(organization_id)')
      .eq('invoices.organization_id', orgId)
      .gte('payment_date', fromIso)
      .lt('payment_date', toIso),
    supabase
      .from('appointments')
      .select('status')
      .eq('organization_id', orgId)
      .gte('scheduled_at', fromIso)
      .lt('scheduled_at', toIso),
    supabase
      .from('patients')
      .select('id', { count: 'exact', head: true })
      .eq('organization_id', orgId)
      .gte('created_at', fromIso)
      .lt('created_at', toIso),
  ]);
  if (invoices.error) throw invoices.error;
  if (payments.error) throw payments.error;
  if (appointments.error) throw appointments.error;
  if (patients.error) throw patients.error;

  const keys = monthKeys(fromDate, toDate);
  const invoicedCents = new Map<string, number>(keys.map((k) => [k, 0]));
  const collectedCents = new Map<string, number>(keys.map((k) => [k, 0]));

  for (const row of invoices.data ?? []) {
    const key = localDateKey(new Date(row.invoice_date), CLINIC_TZ).slice(0, 7);
    if (invoicedCents.has(key)) invoicedCents.set(key, (invoicedCents.get(key) ?? 0) + Math.round(Number(row.total) * 100));
  }
  for (const row of payments.data ?? []) {
    const key = localDateKey(new Date(row.payment_date), CLINIC_TZ).slice(0, 7);
    if (collectedCents.has(key)) collectedCents.set(key, (collectedCents.get(key) ?? 0) + Math.round(Number(row.amount) * 100));
  }

  const months = keys.map((month) => ({
    month,
    invoiced: (invoicedCents.get(month) ?? 0) / 100,
    collected: (collectedCents.get(month) ?? 0) / 100,
  }));
  const sum = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0) / 100;

  const appointmentsByStatus = Object.fromEntries(APPOINTMENT_STATUSES.map((s) => [s, 0])) as Record<AppointmentStatus, number>;
  for (const row of appointments.data ?? []) {
    const status = row.status as AppointmentStatus;
    appointmentsByStatus[status] = (appointmentsByStatus[status] ?? 0) + 1;
  }

  return {
    months,
    totals: { invoiced: sum(invoicedCents), collected: sum(collectedCents) },
    appointmentsByStatus,
    newPatients: patients.count ?? 0,
  };
}
