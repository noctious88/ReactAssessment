export type UserRole = 'Admin' | 'Editor' | 'Viewer'
export type UserStatus = 'Active' | 'Inactive'

export type UserProject = {
  id: string
  name: string
  priority: 'Low' | 'Medium' | 'High'
  active: boolean
}

export type UserRecord = {
  id: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  projects: UserProject[]
}

/** Partial update applied to a user — validated inside UsersContext before commit */
export type UserPatch = {
  role?: UserRole
  status?: UserStatus
}

/** The two inline-editable field identifiers */
export type EditingField = 'role' | 'status'
