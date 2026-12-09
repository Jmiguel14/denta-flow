const DEFAULT_PATH = '/dashboard';

// Evita open redirects: solo rutas internas relativas.
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) {
    return DEFAULT_PATH;
  }
  return next;
}
