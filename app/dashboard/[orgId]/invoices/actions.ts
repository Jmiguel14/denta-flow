'use server';

import type { SupabaseClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getMembership } from '@/lib/patients/access';
import { UUID_RE } from '@/lib/patients/schema';
import {
  formatUSD,
  invoiceSchema,
  invoiceTotals,
  paymentSchema,
  serviceSchema,
  type InvoiceLine,
} from '@/lib/billing/schema';

export type BillingFormState = { error?: string; notice?: string };

type Access = { ok: true; supabase: SupabaseClient; userId: string } | { ok: false; error: string };

// Facturas y pagos: requiere can_view_financial (RLS lo aplica también en la base de datos).
async function financialAccess(orgId: string): Promise<Access> {
  if (!UUID_RE.test(orgId)) return { ok: false, error: 'Consultorio inválido' };
  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership) return { ok: false, error: 'No perteneces a este consultorio' };
  if (!membership.canViewFinancial) return { ok: false, error: 'No tienes permiso para gestionar facturas y pagos' };
  return { ok: true, supabase, userId: membership.userId };
}

// Catálogo de servicios: la política RLS de services_catalog solo deja escribir a quien administra el equipo.
async function catalogAccess(orgId: string): Promise<Access> {
  if (!UUID_RE.test(orgId)) return { ok: false, error: 'Consultorio inválido' };
  const supabase = await createClient();
  const membership = await getMembership(supabase, orgId);
  if (!membership) return { ok: false, error: 'No perteneces a este consultorio' };
  if (!membership.canManageUsers) return { ok: false, error: 'Solo quien administra el equipo puede cambiar el catálogo' };
  return { ok: true, supabase, userId: membership.userId };
}

const text = (formData: FormData, key: string) => formData.get(key)?.toString() ?? '';
const toNumber = (v: unknown) => (typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN);

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? 'Datos inválidos';
}

// Las líneas llegan como JSON desde el formulario; los números vacíos quedan como NaN para que la validación avise.
function parseLines(raw: string) {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(data)) return null;
  return data.map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    return {
      service: typeof row.service === 'string' ? row.service : '',
      qty: toNumber(row.qty),
      unit_price: toNumber(row.unit_price),
    };
  });
}

export async function createInvoice(orgId: string, _prev: BillingFormState, formData: FormData): Promise<BillingFormState> {
  const access = await financialAccess(orgId);
  if (!access.ok) return { error: access.error };

  const rawLines = parseLines(text(formData, 'lines'));
  if (!rawLines) return { error: 'Revisa los servicios de la factura' };

  const parsed = invoiceSchema.safeParse({
    patient_id: text(formData, 'patient_id'),
    lines: rawLines,
    discount: toNumber(text(formData, 'discount') || '0'),
    payment_method: text(formData, 'payment_method') || undefined,
    due_date: text(formData, 'due_date') || undefined,
    notes: text(formData, 'notes'),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const input = parsed.data;

  // El paciente debe ser del mismo consultorio.
  const { data: patient } = await access.supabase
    .from('patients')
    .select('id')
    .eq('organization_id', orgId)
    .eq('id', input.patient_id)
    .maybeSingle();
  if (!patient) return { error: 'No se encontró el paciente en este consultorio' };

  const lines: InvoiceLine[] = input.lines.map((l) => ({
    service: l.service,
    qty: l.qty,
    unit_price: l.unit_price,
    subtotal: Math.round(l.qty * l.unit_price * 100) / 100,
  }));
  const { subtotal, total } = invoiceTotals(input.lines, input.discount);

  // invoice_number lo asigna el trigger de la base de datos (INV-AAAA-NNN).
  const { data, error } = await access.supabase
    .from('invoices')
    .insert({
      organization_id: orgId,
      patient_id: input.patient_id,
      subtotal,
      discount: input.discount,
      total,
      services: lines,
      payment_method: input.payment_method,
      due_date: input.due_date,
      notes: input.notes,
    })
    .select('id')
    .single();
  if (error) {
    if (error.code === '23505') return { error: 'Se generó un número de factura repetido. Intenta de nuevo.' };
    console.error('[billing] invoice insert failed', error.code, error.message);
    return { error: 'No se pudo guardar la factura' };
  }

  revalidatePath(`/dashboard/${orgId}/invoices`);
  redirect(`/dashboard/${orgId}/invoices/${data.id}`);
}

export async function registerPayment(
  orgId: string,
  invoiceId: string,
  _prev: BillingFormState,
  formData: FormData
): Promise<BillingFormState> {
  if (!UUID_RE.test(invoiceId)) return { error: 'Factura inválida' };
  const access = await financialAccess(orgId);
  if (!access.ok) return { error: access.error };

  const parsed = paymentSchema.safeParse({
    amount: text(formData, 'amount'),
    payment_method: text(formData, 'payment_method') || undefined,
    reference: text(formData, 'reference'),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  const input = parsed.data;

  const { data: invoice } = await access.supabase
    .from('invoices')
    .select('amount_pending')
    .eq('organization_id', orgId)
    .eq('id', invoiceId)
    .maybeSingle();
  if (!invoice) return { error: 'No se encontró la factura' };

  const pending = Number(invoice.amount_pending);
  if (pending <= 0) return { error: 'Esta factura ya está pagada' };
  if (input.amount > pending) return { error: `El pago supera el saldo pendiente (${formatUSD(pending)})` };

  // El trigger de pagos vuelve a validar el saldo dentro de la transacción (por si alguien pagó al mismo tiempo).
  const { error } = await access.supabase.from('payments').insert({
    invoice_id: invoiceId,
    amount: input.amount,
    payment_method: input.payment_method,
    reference: input.reference,
    created_by: access.userId,
  });
  if (error) {
    if (error.code === '23514') return { error: 'El pago supera el saldo pendiente de la factura' };
    console.error('[billing] payment insert failed', error.code, error.message);
    return { error: 'No se pudo registrar el pago' };
  }

  revalidatePath(`/dashboard/${orgId}/invoices`);
  revalidatePath(`/dashboard/${orgId}/invoices/${invoiceId}`);
  return { notice: 'Pago registrado' };
}

function serviceFields(formData: FormData) {
  return {
    name: text(formData, 'name'),
    default_price: text(formData, 'default_price'),
    estimated_duration_minutes: text(formData, 'estimated_duration_minutes'),
    category: text(formData, 'category'),
    description: text(formData, 'description'),
  };
}

function serviceSaveError(error: { code?: string; message: string }) {
  if (error.code === '23505') return 'Ya existe un servicio con ese nombre';
  console.error('[billing] service write failed', error.code, error.message);
  return 'No se pudo guardar el servicio';
}

export async function createService(orgId: string, _prev: BillingFormState, formData: FormData): Promise<BillingFormState> {
  const access = await catalogAccess(orgId);
  if (!access.ok) return { error: access.error };

  const parsed = serviceSchema.safeParse(serviceFields(formData));
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const { error } = await access.supabase.from('services_catalog').insert({ organization_id: orgId, ...parsed.data });
  if (error) return { error: serviceSaveError(error) };

  revalidatePath(`/dashboard/${orgId}/invoices/services`);
  return { notice: 'Servicio creado' };
}

export async function updateService(
  orgId: string,
  serviceId: string,
  _prev: BillingFormState,
  formData: FormData
): Promise<BillingFormState> {
  if (!UUID_RE.test(serviceId)) return { error: 'Servicio inválido' };
  const access = await catalogAccess(orgId);
  if (!access.ok) return { error: access.error };

  const parsed = serviceSchema.safeParse(serviceFields(formData));
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const { data, error } = await access.supabase
    .from('services_catalog')
    .update(parsed.data)
    .eq('organization_id', orgId)
    .eq('id', serviceId)
    .select('id')
    .maybeSingle();
  if (error) return { error: serviceSaveError(error) };
  if (!data) return { error: 'No se encontró el servicio' };

  revalidatePath(`/dashboard/${orgId}/invoices/services`);
  return { notice: 'Servicio actualizado' };
}

// Activa o desactiva un servicio sin borrarlo; las facturas ya emitidas conservan sus datos.
export async function setServiceActive(orgId: string, serviceId: string, active: boolean): Promise<void> {
  if (!UUID_RE.test(serviceId)) throw new Error('Servicio inválido');
  const access = await catalogAccess(orgId);
  if (!access.ok) throw new Error(access.error);

  const { error } = await access.supabase
    .from('services_catalog')
    .update({ is_active: active })
    .eq('organization_id', orgId)
    .eq('id', serviceId);
  if (error) throw new Error('No se pudo actualizar el servicio');

  revalidatePath(`/dashboard/${orgId}/invoices/services`);
}
