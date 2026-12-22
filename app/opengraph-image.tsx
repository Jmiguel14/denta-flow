import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

// Imagen para redes (1200×630), generada en build a partir del logo de marca.
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'DentaFlow: agenda, pacientes y cobros para consultorios odontológicos';

export default async function OpengraphImage() {
  const svg = await readFile(join(process.cwd(), 'public/brand/logo.svg'));
  const logo = `data:image/svg+xml;base64,${svg.toString('base64')}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px',
          background: '#f6f7f9',
          color: '#0f172a',
          fontFamily: 'sans-serif',
        }}
      >
        <img src={logo} width={420} height={112} alt="" />
        <div style={{ marginTop: 56, fontSize: 60, fontWeight: 700, lineHeight: 1.1 }}>
          La agenda, los pacientes y los cobros de tu consultorio.
        </div>
        <div style={{ marginTop: 28, fontSize: 30, color: '#475569' }}>Empieza gratis · Planes a medida</div>
      </div>
    ),
    { ...size }
  );
}
