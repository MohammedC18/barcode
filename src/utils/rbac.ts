import type { PermissionKey, UserRole } from '../types/portal';

const ROLE_PERMISSIONS: Record<UserRole, readonly PermissionKey[]> = {
  'Super Admin': [
    'studio:view',
    'template:create',
    'template:edit',
    'template:archive',
    'template:delete',
    'template:set_default',
    'template:assign',
    'employee:view_all',
    'employee:edit_all',
    'employee:import',
    'employee:edit_own',
    'request:submit',
    'request:review',
    'request:approve',
    'request:reject',
    'deployment:simulate',
    'deployment:view_logs',
    'user:manage',
    'settings:global',
  ],
  Admin: [
    'studio:view',
    'template:create',
    'template:edit',
    'template:archive',
    'template:assign',
    'employee:view_all',
    'employee:edit_all',
    'employee:import',
    'employee:edit_own',
    'request:submit',
    'request:review',
    'request:reject',
    'deployment:view_logs',
  ],
  User: [
    'employee:edit_own',
    'request:submit',
  ],
};

export function hasPermission(role: UserRole, permission: PermissionKey): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getRolePermissions(role: UserRole): readonly PermissionKey[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function assertPermission(
  role: UserRole,
  permission: PermissionKey,
  actionLabel = 'perform this action'
): { ok: true } | { ok: false; message: string } {
  if (hasPermission(role, permission)) {
    return { ok: true };
  }
  return {
    ok: false,
    message: `Role "${role}" does not have "${permission}" permission to ${actionLabel}.`,
  };
}
