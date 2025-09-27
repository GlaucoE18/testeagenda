export const ROLES = {
  STAFF: "staff",
  MANAGER: "manager",
  ADMIN: "admin",
} as const

export type UserRole = (typeof ROLES)[keyof typeof ROLES]

export const PERMISSIONS = {
  // Permissões básicas (todos os usuários)
  VIEW_DASHBOARD: ["staff", "manager", "admin"],
  VIEW_CALENDAR: ["staff", "manager", "admin"],
  VIEW_EVENTS: ["staff", "manager", "admin"],

  // Permissões de gerente
  CREATE_EVENTS: ["manager", "admin"],
  EDIT_EVENTS: ["manager", "admin"],
  DELETE_EVENTS: ["manager", "admin"],
  VIEW_AUDITORIUMS: ["manager", "admin"],
  CREATE_AUDITORIUMS: ["manager", "admin"],
  EDIT_AUDITORIUMS: ["manager", "admin"],
  VIEW_STATS: ["manager", "admin"],
  GENERATE_REPORTS: ["manager", "admin"],

  // Permissões de administrador
  MANAGE_USERS: ["admin"],
  DELETE_AUDITORIUMS: ["admin"],
  SYSTEM_SETTINGS: ["admin"],
  VIEW_ALL_DATA: ["admin"],
} as const

export function hasPermission(userRole: UserRole, permission: keyof typeof PERMISSIONS): boolean {
  return PERMISSIONS[permission].includes(userRole)
}

export function canAccessRoute(userRole: UserRole, route: string): boolean {
  const routePermissions: Record<string, keyof typeof PERMISSIONS> = {
    "/dashboard/admin/users": "MANAGE_USERS",
    "/dashboard/auditoriums": "VIEW_AUDITORIUMS",
    "/dashboard/stats": "VIEW_STATS",
    "/dashboard/settings": "SYSTEM_SETTINGS",
  }

  const permission = routePermissions[route]
  return permission ? hasPermission(userRole, permission) : true
}
