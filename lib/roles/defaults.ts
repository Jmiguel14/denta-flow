// Valores por defecto de permisos al elegir un rol en la invitación.
// Las banderas son independientes: el admin puede cambiarlas después en el equipo.
export const ROLES = [
  { value: 'admin', label: 'Administrador' },
  { value: 'dentist', label: 'Odontólogo' },
  { value: 'assistant', label: 'Asistente' },
] as const;

export type RoleValue = (typeof ROLES)[number]['value'];

export type Permissions = {
  can_manage_users: boolean;
  can_view_financial: boolean;
  can_edit_patients: boolean;
};

export const ROLE_DEFAULTS: Record<RoleValue, Permissions> = {
  admin: { can_manage_users: true, can_view_financial: true, can_edit_patients: true },
  dentist: { can_manage_users: false, can_view_financial: false, can_edit_patients: true },
  assistant: { can_manage_users: false, can_view_financial: false, can_edit_patients: true },
};
