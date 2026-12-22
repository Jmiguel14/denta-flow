/* eslint-disable @next/next/no-img-element -- SVG de marca; no necesita optimización de next/image */
// Logo de DentaFlow. Dos variantes del texto: navy para tema claro, claro para tema oscuro.
// La clase `brand-logo-*` se resuelve en globals.css según data-theme y prefers-color-scheme.
export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <>
      <img src="/brand/logo.svg" alt="DentaFlow" className={`brand-logo-light ${className}`} />
      <img src="/brand/logo-dark.svg" alt="DentaFlow" className={`brand-logo-dark ${className}`} />
    </>
  );
}

export function BrandIcon({ className = '' }: { className?: string }) {
  return <img src="/brand/icono.svg" alt="" aria-hidden="true" className={className} />;
}
