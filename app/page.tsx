import { redirect } from 'next/navigation';

// La raíz no tiene contenido propio: el proxy y /dashboard deciden a dónde va cada usuario.
export default function Home() {
  redirect('/dashboard');
}
