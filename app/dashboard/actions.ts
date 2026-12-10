'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type CreateOrganizationState = { error?: string };

export async function createOrganization(
  _prev: CreateOrganizationState,
  formData: FormData
): Promise<CreateOrganizationState> {
  const name = String(formData.get('name') ?? '').trim();
  if (name.length < 2) {
    return { error: 'Ingresa el nombre del consultorio' };
  }

  const supabase = await createClient();
  const { data: orgId, error } = await supabase.rpc('create_organization', { p_name: name });

  if (error || !orgId) {
    return {
      error:
        error?.code === '23505'
          ? 'Ya tienes un consultorio con ese nombre'
          : 'No se pudo crear el consultorio',
    };
  }

  redirect(`/dashboard/${orgId}`);
}
