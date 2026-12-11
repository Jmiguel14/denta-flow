'use client';

import { useState } from 'react';
import { ROLES, ROLE_DEFAULTS, type RoleValue } from '@/lib/roles/defaults';
import { SubmitButton } from '@/components/ui/submit-button';
import { Field } from '@/components/ui/field';
import { Input, Select } from '@/components/ui/input';

type Props = {
  // Server Action ya enlazada al consultorio (inviteMember.bind(null, orgId)).
  action: (formData: FormData) => void | Promise<void>;
};

// Al cambiar el rol se precargan las casillas; el admin puede ajustarlas antes de enviar.
export function InviteMemberForm({ action }: Props) {
  const [role, setRole] = useState<RoleValue>('assistant');
  const [perms, setPerms] = useState(ROLE_DEFAULTS.assistant);

  function changeRole(next: RoleValue) {
    setRole(next);
    setPerms(ROLE_DEFAULTS[next]);
  }

  const perm = (name: keyof typeof perms, label: string) => (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-fg">
      <input
        type="checkbox"
        name={name}
        checked={perms[name]}
        onChange={(e) => setPerms({ ...perms, [name]: e.target.checked })}
        className="h-5 w-5 accent-[var(--brand)]"
      />
      {label}
    </label>
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Email" htmlFor="invite-email" required>
        <Input id="invite-email" name="email" type="email" required placeholder="email@ejemplo.com" autoComplete="off" />
      </Field>
      <Field label="Rol" htmlFor="invite-role" hint="El rol precarga los permisos de abajo.">
        <Select id="invite-role" name="role" value={role} onChange={(e) => changeRole(e.target.value as RoleValue)}>
          {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </Select>
      </Field>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-fg">Permisos</legend>
        {perm('can_manage_users', 'Administrar usuarios')}
        {perm('can_view_financial', 'Ver finanzas')}
        {perm('can_edit_patients', 'Editar pacientes')}
      </fieldset>
      <SubmitButton pendingLabel="Enviando invitación…" className="w-full sm:w-fit">Enviar invitación</SubmitButton>
    </form>
  );
}
