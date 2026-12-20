// Lector de CSV sin dependencias: campos entre comillas, saltos de línea dentro de comillas
// y separador coma o punto y coma (se detecta en la primera línea).

export type CsvRow = { line: number; cells: string[] };
export type CsvResult = { rows: CsvRow[]; error?: string };

export function detectDelimiter(text: string): ',' | ';' {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const commas = (firstLine.match(/,/g) ?? []).length;
  const semicolons = (firstLine.match(/;/g) ?? []).length;
  return semicolons > commas ? ';' : ',';
}

// Filas vacías se descartan, pero conservan su número de línea original para los errores.
export function parseCsv(input: string): CsvResult {
  const text = input.replace(/^﻿/, '');
  const delimiter = detectDelimiter(text);
  const rows: CsvRow[] = [];

  let cells: string[] = [];
  let cell = '';
  let inQuotes = false;
  let line = 1;
  let rowLine = 1;

  const endRow = () => {
    cells.push(cell);
    if (cells.some((c) => c.trim() !== '')) rows.push({ line: rowLine, cells });
    cells = [];
    cell = '';
    rowLine = line + 1;
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === '\n') line++;
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      cells.push(cell);
      cell = '';
    } else if (ch === '\r') {
      // El salto real llega con \n; un \r suelto se ignora.
    } else if (ch === '\n') {
      endRow();
      line++;
    } else {
      cell += ch;
    }
  }

  if (inQuotes) return { rows: [], error: 'Hay una comilla sin cerrar en el archivo' };
  if (cells.length > 0 || cell !== '') endRow();

  return { rows };
}
