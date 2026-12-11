import { z } from 'zod';
import { UUID_RE } from '@/lib/patients/schema';
import { DATE_RE } from '@/lib/appointments/time';

export const PAYMENT_METHODS = ['cash', 'card', 'transfer', 'insurance', 'credit'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  card: 'Tarjeta',
  transfer: 'Transferencia',
  insurance: 'Seguro',
  credit: 'Crédito',
};

export const INVOICE_STATUS_LABELS = {
  pending: 'Pendiente',
  partial: 'Parcial',
  paid: 'Pagada',
} as const;
export type InvoiceStatus = keyof typeof INVOICE_STATUS_LABELS;

export const MAX_MONEY = 99999.99;

const usd = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });
export function formatUSD(value: number) {
  return usd.format(value);
}

export type InvoiceLine = { service: string; qty: number; unit_price: number; subtotal: number };

// Subtotal y total en centavos para evitar errores de punto flotante.
export function invoiceTotals(lines: { qty: number; unit_price: number }[], discount: number) {
  const subtotalCents = lines.reduce((sum, l) => sum + Math.round(l.qty * l.unit_price * 100), 0);
  const discountCents = Math.round(discount * 100);
  return { subtotal: subtotalCents / 100, total: (subtotalCents - discountCents) / 100 };
}

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label}: máximo ${max} caracteres`)
    .optional()
    .transform((v) => v || null);

// Texto de dinero ("25", "25.5", "25.50") convertido a número.
const moneyText = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,5}(\.\d{1,2})?$/, `${label}: ingresa un monto válido, por ejemplo 25.50`)
    .transform(Number);

export const serviceSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre del servicio').max(120, 'El nombre puede tener hasta 120 caracteres'),
  default_price: moneyText('El precio'),
  estimated_duration_minutes: z
    .string()
    .trim()
    .regex(/^\d+$/, 'Escribe la duración en minutos')
    .transform(Number)
    .pipe(z.number().int().min(5, 'La duración mínima es 5 minutos').max(480, 'La duración máxima es 480 minutos')),
  category: optionalText(100, 'Categoría'),
  description: optionalText(500, 'Descripción'),
});

export const invoiceLineSchema = z.object({
  service: z.string().trim().min(1, 'Escribe el nombre de cada servicio').max(200, 'El nombre del servicio es muy largo'),
  qty: z.number({ message: 'Cantidad no válida' }).int('Cantidad no válida').min(1, 'La cantidad mínima es 1').max(99, 'La cantidad máxima es 99'),
  unit_price: z
    .number({ message: 'Precio no válido' })
    .min(0, 'El precio no puede ser negativo')
    .max(MAX_MONEY, 'El precio es demasiado alto'),
});

export const invoiceSchema = z
  .object({
    patient_id: z.string().regex(UUID_RE, 'Elige un paciente para la factura'),
    lines: z
      .array(invoiceLineSchema)
      .min(1, 'Agrega al menos un servicio a la factura')
      .max(30, 'Máximo 30 servicios por factura'),
    discount: z
      .number({ message: 'Descuento no válido' })
      .min(0, 'El descuento no puede ser negativo')
      .max(MAX_MONEY, 'El descuento es demasiado alto'),
    payment_method: z
      .enum(PAYMENT_METHODS, { message: 'Método de pago no válido' })
      .optional()
      .transform((v) => v ?? null),
    due_date: z
      .string()
      .regex(DATE_RE, 'Fecha de vencimiento no válida')
      .optional()
      .transform((v) => v ?? null),
    notes: optionalText(1000, 'Notas'),
  })
  .refine((v) => v.discount <= invoiceTotals(v.lines, 0).subtotal, {
    message: 'El descuento no puede ser mayor al subtotal',
    path: ['discount'],
  });

export const paymentSchema = z.object({
  amount: moneyText('El monto').refine((v) => v > 0, 'El monto debe ser mayor a 0'),
  payment_method: z.enum(PAYMENT_METHODS, { message: 'Elige un método de pago' }),
  reference: optionalText(255, 'Referencia'),
});
