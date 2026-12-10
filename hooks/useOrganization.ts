'use client';

import { useParams } from 'next/navigation';

// Devuelve el consultorio activo, leído de la URL /dashboard/[orgId]/...
export function useOrganization() {
  const { orgId } = useParams<{ orgId: string }>();
  return { orgId };
}
