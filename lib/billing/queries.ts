import type { SupabaseClient } from '@supabase/supabase-js';
import type { InvoiceLine, InvoiceStatus, PaymentMethod } from '@/lib/billing/schema';

export type InvoiceListRow = {
  id: string;
  invoice_number: string;
  invoice_date: string;
  total: number;
  amount_pending: number;
  payment_status: InvoiceStatus;
  patient_name: string;
};

type PatientEmbed = { first_name: string; last_name: string } | { first_name: string; last_name: string }[] | null;

function nameOf(patients: PatientEmbed) {
  const p = Array.isArray(patients) ? patients[0] : patients;
  return p ? `${p.first_name} ${p.last_name}` : 'Paciente';
}

// Facturas del consultorio, de la más reciente a la más antigua.
export async function listInvoices(supabase: SupabaseClient, orgId: string): Promise<InvoiceListRow[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('id, invoice_number, invoice_date, total, amount_pending, payment_status, patients(first_name, last_name)')
    .eq('organization_id', orgId)
    .order('invoice_date', { ascending: false })
    .limit(200);
  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    invoice_number: row.invoice_number,
    invoice_date: row.invoice_date,
    total: Number(row.total),
    amount_pending: Number(row.amount_pending),
    payment_status: row.payment_status as InvoiceStatus,
    patient_name: nameOf(row.patients as PatientEmbed),
  }));
}

export type InvoiceDetail = {
  id: string;
  patient_id: string;
  patient_name: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string | null;
  subtotal: number;
  discount: number;
  total: number;
  amount_paid: number;
  amount_pending: number;
  payment_status: InvoiceStatus;
  payment_method: PaymentMethod | null;
  notes: string | null;
  lines: InvoiceLine[];
  payments: {
    id: string;
    amount: number;
    payment_method: PaymentMethod;
    payment_date: string;
    reference: string | null;
  }[];
};

export async function getInvoice(supabase: SupabaseClient, orgId: string, invoiceId: string): Promise<InvoiceDetail | null> {
  const { data, error } = await supabase
    .from('invoices')
    .select(
      'id, patient_id, invoice_number, invoice_date, due_date, subtotal, discount, total, amount_paid, amount_pending, payment_status, payment_method, services, notes, patients(first_name, last_name)'
    )
    .eq('organization_id', orgId)
    .eq('id', invoiceId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const { data: payments, error: payError } = await supabase
    .from('payments')
    .select('id, amount, payment_method, payment_date, reference')
    .eq('invoice_id', invoiceId)
    .order('payment_date');
  if (payError) throw payError;

  return {
    id: data.id,
    patient_id: data.patient_id,
    patient_name: nameOf(data.patients as PatientEmbed),
    invoice_number: data.invoice_number,
    invoice_date: data.invoice_date,
    due_date: data.due_date,
    subtotal: Number(data.subtotal),
    discount: Number(data.discount),
    total: Number(data.total),
    amount_paid: Number(data.amount_paid),
    amount_pending: Number(data.amount_pending),
    payment_status: data.payment_status as InvoiceStatus,
    payment_method: (data.payment_method as PaymentMethod | null) ?? null,
    notes: data.notes,
    lines: (data.services as unknown as InvoiceLine[] | null) ?? [],
    payments: (payments ?? []).map((p) => ({
      id: p.id,
      amount: Number(p.amount),
      payment_method: p.payment_method as PaymentMethod,
      payment_date: p.payment_date,
      reference: p.reference,
    })),
  };
}

export type ServiceRow = {
  id: string;
  name: string;
  default_price: number;
  estimated_duration_minutes: number;
  category: string | null;
  description: string | null;
  is_active: boolean;
};

export async function listServices(supabase: SupabaseClient, orgId: string, activeOnly = false): Promise<ServiceRow[]> {
  let query = supabase
    .from('services_catalog')
    .select('id, name, default_price, estimated_duration_minutes, category, description, is_active')
    .eq('organization_id', orgId)
    .order('name');
  if (activeOnly) query = query.eq('is_active', true);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((s) => ({ ...s, default_price: Number(s.default_price) }));
}
