## Why
El rol de un miembro no define sus permisos: las tres banderas son independientes y el formulario de invitación no sugiere valores según el rol. Un asistente nuevo puede quedar sin permisos o con permisos excesivos sin que el admin lo note.

## What Changes
- Matriz de valores por defecto por rol: admin con todos los permisos; odontólogo y asistente con "Editar pacientes" y sin finanzas ni administración de usuarios.
- Al elegir un rol en la invitación, se precargan las casillas. El admin puede modificarlas antes de enviar.
- Las banderas siguen siendo independientes en la base de datos y en las políticas RLS: el rol no se usa para autorizar.

## Fuera de alcance
- Cambiar la lógica de RLS o las funciones de permiso.
- Roles personalizados o plantillas por consultorio.
