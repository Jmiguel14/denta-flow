'use client';

import { useActionState, useState } from 'react';
import { createInvoice, type BillingFormState } from '@/app/dashboard/[orgId]/invoices/actions';
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS, formatUSD, invoiceTotals } from '@/lib/billing/schema';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input, Select, Textarea } from '@/components/ui/input';
import { SubmitButton } from '@/components/ui/submit-button';
import { Toast } from '@/components/ui/toast';

type Line = { key: string; service: string; qty: string; unit_price: string };
type Props = {
  orgId: string;
  patients: { id: string; label: string }[];
  services: { name: string; default_price: number }[];
  defaultPatientId: string;
};

const initialState: BillingFormState = {};
const toNumber = (v: string) => (v.trim() === '' ? NaN : Number(v));

export function InvoiceForm({ orgId, patients, services, defaultPatientId }: Props) {
  const [state, formAction] = useActionState(createInvoice.bind(null, orgId), initialState);
  const [lines, setLines] = useState<Line[]>([{ key: 'first', service: '', qty: '1', unit_price: '' }]);
  const [patientId, setPatientId] = useState(defaultPatientId);
  const [discount, setDiscount] = useState('0');
  const [openLine, setOpenLine] = useState<string | null>(null);

  const totals = invoiceTotals(
    lines.map((l) => ({ qty: toNumber(l.qty) || 0, unit_price: toNumber(l.unit_price) || 0 })),
    toNumber(discount) || 0
  );

  function updateLine(key: string, patch: Partial<Line>) {
    setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  }

  // Si el nombre coincide con el catálogo y el precio está vacío, se llena con el precio del catálogo.
  function setService(key: string, name: string) {
    const match = services.find((s) => s.name.toLowerCase() === name.trim().toLowerCase());
    setLines((ls) =>
      ls.map((l) =>
        l.key !== key ? l : { ...l, service: name, unit_price: l.unit_price === '' && match ? String(match.default_price) : l.unit_price }
      )
    );
  }

  // Lista propia del catálogo: muestra todos los servicios activos al enfocar y filtra mientras se escribe.
  function suggestionsFor(text: string) {
    const q = text.trim().toLowerCase();
    return services.filter((s) => s.name.toLowerCase().includes(q));
  }

  function addLine() {
    setLines((ls) => [...ls, { key: crypto.randomUUID(), service: '', qty: '1', unit_price: '' }]);
  }

  function removeLine(key: string) {
    setLines((ls) => (ls.length > 1 ? ls.filter((l) => l.key !== key) : ls));
  }

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      <input
        type="hidden"
        name="lines"
        value={JSON.stringify(lines.map(({ service, qty, unit_price }) => ({ service, qty, unit_price })))}
      />

      <Field label="Paciente" htmlFor="patient_id" required>
        <Select id="patient_id" name="patient_id" value={patientId} onChange={(e) => setPatientId(e.target.value)}>
          <option value="">Selecciona un paciente</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </Select>
      </Field>

      <section className="flex flex-col gap-3" aria-labelledby="lines-title">
        <h2 id="lines-title" className="text-sm font-semibold text-fg">
          Servicios
        </h2>
        {lines.map((line, i) => {
          const qty = toNumber(line.qty) || 0;
          const price = toNumber(line.unit_price) || 0;
          return (
            <div key={line.key} className="grid grid-cols-2 gap-3 rounded-xl border border-border p-3 sm:grid-cols-12 sm:items-end">
              <Field label={`Servicio ${i + 1}`} htmlFor={`service-${line.key}`} className="col-span-2 sm:col-span-5">
                <div className="relative">
                  <Input
                    id={`service-${line.key}`}
                    autoComplete="off"
                    placeholder="Consulta, limpieza, resina…"
                    value={line.service}
                    onChange={(e) => {
                      setService(line.key, e.target.value);
                      setOpenLine(line.key);
                    }}
                    onFocus={() => setOpenLine(line.key)}
                    onBlur={() => setOpenLine((k) => (k === line.key ? null : k))}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setOpenLine(null);
                    }}
                  />
                  {openLine === line.key && suggestionsFor(line.service).length > 0 && (
                    <ul
                      role="listbox"
                      aria-label={`Servicios del catálogo para la línea ${i + 1}`}
                      className="absolute left-0 right-0 z-20 mt-1 max-h-60 overflow-y-auto rounded-xl border border-border bg-surface py-1 shadow-elevated"
                    >
                      {suggestionsFor(line.service).map((s) => (
                        <li key={s.name} role="option" aria-selected={s.name === line.service}>
                          <button
                            type="button"
                            // onMouseDown evita que el campo pierda el foco antes de elegir.
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setService(line.key, s.name);
                              setOpenLine(null);
                            }}
                            className="flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm text-fg hover:bg-surface-2"
                          >
                            <span className="truncate">{s.name}</span>
                            <span className="shrink-0 tabular-nums text-muted">{formatUSD(s.default_price)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Field>
              <Field label="Cantidad" htmlFor={`qty-${line.key}`} className="sm:col-span-2">
                <Input
                  id={`qty-${line.key}`}
                  type="number"
                  min={1}
                  max={99}
                  step={1}
                  value={line.qty}
                  onChange={(e) => updateLine(line.key, { qty: e.target.value })}
                />
              </Field>
              <Field label="Precio unitario (USD)" htmlFor={`price-${line.key}`} className="sm:col-span-2">
                <Input
                  id={`price-${line.key}`}
                  type="number"
                  min={0}
                  step="0.01"
                  inputMode="decimal"
                  value={line.unit_price}
                  onChange={(e) => updateLine(line.key, { unit_price: e.target.value })}
                />
              </Field>
              <p className="text-sm font-medium tabular-nums text-fg sm:col-span-2 sm:pb-2.5">{formatUSD(qty * price)}</p>
              <Button
                type="button"
                variant="ghost"
                onClick={() => removeLine(line.key)}
                disabled={lines.length === 1}
                aria-label={`Quitar servicio ${i + 1}`}
                className="sm:col-span-1"
              >
                Quitar
              </Button>
            </div>
          );
        })}
        <div>
          <Button type="button" variant="secondary" onClick={addLine}>
            Agregar servicio
          </Button>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Descuento (USD)" htmlFor="discount">
          <Input id="discount" name="discount" type="number" min={0} step="0.01" inputMode="decimal" value={discount} onChange={(e) => setDiscount(e.target.value)} />
        </Field>
        <Field label="Fecha de vencimiento" htmlFor="due_date">
          <Input id="due_date" name="due_date" type="date" />
        </Field>
        <Field label="Método de pago previsto" htmlFor="payment_method">
          <Select id="payment_method" name="payment_method" defaultValue="">
            <option value="">Sin definir</option>
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {PAYMENT_METHOD_LABELS[m]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Notas" htmlFor="notes" className="sm:col-span-2">
          <Textarea id="notes" name="notes" rows={2} />
        </Field>
      </div>

      <div className="flex flex-col gap-2 rounded-xl bg-surface-2 p-4 text-sm" aria-live="polite">
        <div className="flex items-center justify-between">
          <span className="text-muted">Subtotal</span>
          <span className="tabular-nums text-fg">{formatUSD(totals.subtotal)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted">Descuento</span>
          <span className="tabular-nums text-fg">−{formatUSD(toNumber(discount) || 0)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-2 text-base font-semibold">
          <span className="text-fg">Total</span>
          <span className="tabular-nums text-fg">{formatUSD(totals.total)}</span>
        </div>
      </div>

      {state.error && <Toast tone="error">{state.error}</Toast>}

      <div className="flex justify-end">
        <SubmitButton pendingLabel="Guardando…" className="w-full sm:w-auto">
          Crear factura
        </SubmitButton>
      </div>
    </form>
  );
}
