'use client';

import { useActionState } from 'react';
import { registerPayment, type BillingFormState } from '@/app/dashboard/[orgId]/invoices/actions';
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS } from '@/lib/billing/schema';
import { Field } from '@/components/ui/field';
import { Input, Select, Textarea } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { Toast } from '@/components/ui/toast';

type Props = { orgId: string; invoiceId: string; pending: number };

const initialState: BillingFormState = {};

export function PaymentForm({ orgId, invoiceId, pending }: Props) {
  const [state, formAction] = useActionState(registerPayment.bind(null, orgId, invoiceId), initialState);

  return (
    // La key cambia con el saldo para que el monto sugerido se actualice tras cada pago.
    <form key={pending.toFixed(2)} action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field label="Monto (USD)" htmlFor="amount" required hint={`Saldo pendiente: ${pending.toFixed(2)}`}>
        <Input id="amount" name="amount" type="number" min={0.01} max={pending} step="0.01" inputMode="decimal" defaultValue={pending.toFixed(2)} />
      </Field>
      <Field label="Método" htmlFor="payment_method" required>
        <Select id="payment_method" name="payment_method" defaultValue="cash">
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>
              {PAYMENT_METHOD_LABELS[m]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Referencia" htmlFor="reference" className="sm:col-span-2" hint="Número de transferencia, voucher o recibo (opcional)">
        <Textarea id="reference" name="reference" rows={1} />
      </Field>

      {state.error && <Toast tone="error" className="sm:col-span-2">{state.error}</Toast>}
      {state.notice && !state.error && <Toast tone="success" className="sm:col-span-2">{state.notice}</Toast>}

      <div className="sm:col-span-2 sm:flex sm:justify-end">
        <SubmitButton pendingLabel="Registrando…" className="w-full sm:w-auto">
          Registrar pago
        </SubmitButton>
      </div>
    </form>
  );
}
