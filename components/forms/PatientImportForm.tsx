'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Upload } from 'lucide-react';
import { commitPatientImport, previewPatientImport, type ImportPreview } from '@/app/dashboard/[orgId]/patients/import/actions';
import { buildTemplateCsv, IMPORT_MAX_BYTES } from '@/lib/patients/import-schema';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Toast } from '@/components/ui/toast';

type Props = { orgId: string };

export function PatientImportForm({ orgId }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function downloadTemplate() {
    const blob = new Blob([buildTemplateCsv()], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'plantilla_pacientes.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function reset() {
    setFile(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    setError(null);
    setDone(null);
    setPreview(null);
    setFile(null);
    if (!selected) return;

    if (selected.size > IMPORT_MAX_BYTES) {
      setError('El archivo supera 1 MB. Divídelo en archivos más pequeños.');
      return;
    }

    const text = await selected.text();
    setFile({ name: selected.name, text });
    startTransition(async () => {
      const result = await previewPatientImport(orgId, text);
      if (!result.ok) {
        setError(result.error);
        setFile(null);
        return;
      }
      setPreview(result.preview);
    });
  }

  function confirmImport() {
    if (!file) return;
    setError(null);
    startTransition(async () => {
      const result = await commitPatientImport(orgId, file.name, file.text);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setDone(
        `Se importaron ${result.created} ${result.created === 1 ? 'paciente' : 'pacientes'}.` +
          (result.skipped > 0 ? ` ${result.skipped} ${result.skipped === 1 ? 'fila no se importó' : 'filas no se importaron'}.` : '')
      );
      reset();
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h2 className="text-sm font-semibold text-fg">1. Descarga la plantilla</h2>
        <p className="text-sm text-muted">
          Columnas fijas. Las fechas van como DD/MM/AAAA. La cédula debe ser válida; pasaporte o sin documento también se aceptan.
        </p>
        <div>
          <Button variant="secondary" type="button" onClick={downloadTemplate}>
            <Download className="h-4 w-4" aria-hidden />
            Descargar plantilla
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 shadow-soft">
        <h2 className="text-sm font-semibold text-fg">2. Sube tu archivo</h2>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted transition-colors hover:border-brand hover:text-brand">
          <Upload className="h-5 w-5" aria-hidden />
          <span>{file ? file.name : 'Elige un archivo CSV de hasta 500 filas'}</span>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={onFileChange}
            disabled={pending}
          />
        </label>
        {pending && <p className="text-sm text-muted">Revisando el archivo…</p>}
        {error && <Toast tone="error">{error}</Toast>}
        {done && <Toast tone="success">{done}</Toast>}
      </section>

      {preview && (
        <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-soft" aria-live="polite">
          <h2 className="text-sm font-semibold text-fg">3. Revisa antes de importar</h2>
          <div className="flex flex-wrap gap-2">
            <Badge tone="ok">{preview.validCount} para importar</Badge>
            {preview.errors.length > 0 && <Badge tone="danger">{preview.errors.length} con error</Badge>}
            {preview.omittedCount > 0 && <Badge tone="warn">{preview.omittedCount} ya registrados (omitidos)</Badge>}
            {preview.phoneWarningCount > 0 && <Badge tone="warn">{preview.phoneWarningCount} con teléfono repetido</Badge>}
          </div>

          {preview.errors.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-fg">Filas con error (no se importan)</p>
              <ul className="flex flex-col gap-1 text-sm text-danger">
                {preview.errors.map((e) => (
                  <li key={`${e.line}-${e.message}`}>Línea {e.line}: {e.message}</li>
                ))}
              </ul>
            </div>
          )}

          {preview.rows.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-2 text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">Línea</th>
                    <th scope="col" className="px-3 py-2 font-medium">Paciente</th>
                    <th scope="col" className="px-3 py-2 font-medium">Documento</th>
                    <th scope="col" className="px-3 py-2 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.rows.map((r) => (
                    <tr key={r.line} className="border-t border-border">
                      <td className="px-3 py-2 text-muted">{r.line}</td>
                      <td className="px-3 py-2 text-fg">{r.name}</td>
                      <td className="px-3 py-2 text-muted">{r.document}</td>
                      <td className="px-3 py-2">
                        {r.duplicate === 'documento' && <Badge tone="warn">Ya registrado</Badge>}
                        {r.duplicate === 'telefono' && <Badge tone="warn">Teléfono repetido</Badge>}
                        {!r.duplicate && <Badge tone="ok">Nuevo</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" type="button" onClick={() => { reset(); setError(null); }} disabled={pending}>
              Cancelar
            </Button>
            <Button type="button" onClick={confirmImport} disabled={pending || preview.validCount === 0}>
              {pending ? 'Importando…' : `Importar ${preview.validCount} ${preview.validCount === 1 ? 'paciente' : 'pacientes'}`}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
