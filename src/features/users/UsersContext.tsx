/**
 * UsersContext.tsx
 *
 * Single source of truth for the user list, loaded once from mock JSON.
 *
 * WHY split into two contexts?
 *   A single context object re-renders every consumer on every change.
 *   By splitting we get two subscription tiers:
 *
 *   UsersStateContext   – { users, updatedIds }
 *     Subscribe here if you READ user data.
 *     Re-renders when data changes.
 *
 *   UsersDispatchContext – { updateUser }
 *     Subscribe here if you ONLY call updateUser.
 *     updateUser is wrapped in useCallback with deps=[] (safe because
 *     it uses the functional updater form, not the current state value).
 *     Its reference NEVER changes → dispatch-only consumers NEVER re-render.
 *
 * Hook summary:
 *   useCallback  – keeps updateUser reference stable forever
 *   useMemo      – keeps each context value object stable so React skips
 *                  re-rendering consumers when the provider re-renders for
 *                  unrelated reasons
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'

import rawUsers from '../../../data/users/mockUsers.json'
import type { UserPatch, UserProject, UserRecord, UserRole, UserStatus } from './types'

// ─── Validation constants ─────────────────────────────────────────────────────
// Defined at module level — never re-created on render
const VALID_ROLES: UserRole[]   = ['Admin', 'Editor', 'Viewer']
const VALID_STATUSES: UserStatus[] = ['Active', 'Inactive']
const VALID_PRIORITIES: UserProject['priority'][] = ['Low', 'Medium', 'High']
const MAX_NAME_LENGTH = 20

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

const isValidEmail = (value: unknown): value is string => {
  if (typeof value !== 'string') return false
  const email = value.trim()
  return email.includes('@') && email.split('@')[1]?.includes('.') === true
}

const normalizeName = (value: string): string => value.trim().slice(0, MAX_NAME_LENGTH)

function isValidProject(project: unknown): project is UserProject {
  if (typeof project !== 'object' || project === null) return false
  const p = project as Partial<UserProject>

  return (
    isNonEmptyString(p.id) &&
    isNonEmptyString(p.name) &&
    typeof p.active === 'boolean' &&
    typeof p.priority === 'string' &&
    VALID_PRIORITIES.includes(p.priority as UserProject['priority'])
  )
}

function sanitizeUsers(input: unknown): UserRecord[] {
  if (!Array.isArray(input)) return []

  return input.reduce<UserRecord[]>((acc, item) => {
    if (typeof item !== 'object' || item === null) return acc

    const user = item as Partial<UserRecord>
    const projects = user.projects
    const normalizedName = typeof user.name === 'string' ? normalizeName(user.name) : ''

    const hasValidCoreFields =
      normalizedName.length > 0 &&
      isValidEmail(user.email) &&
      typeof user.role === 'string' &&
      VALID_ROLES.includes(user.role as UserRole) &&
      typeof user.status === 'string' &&
      VALID_STATUSES.includes(user.status as UserStatus)

    const hasNoProjects = projects === undefined
    const hasValidProjects = Array.isArray(projects) && projects.every(isValidProject)

    if (!hasValidCoreFields || (!hasNoProjects && !hasValidProjects)) {
      return acc
    }

    acc.push({
      ...(user as UserRecord),
      name: normalizedName,
      projects: Array.isArray(projects) ? projects : [],
    })

    return acc
  }, [])
}

// ─── Context shapes ───────────────────────────────────────────────────────────

/** Consumed by components that DISPLAY users */
type UsersStateValue = {
  users: UserRecord[]
  /** IDs edited this session — used to apply the amber row highlight */
  updatedIds: Set<string>
}

/** Consumed by components that only need to MUTATE users */
type UsersDispatchValue = {
  updateUser: (id: string, patch: UserPatch) => void
}

// ─── Context objects ──────────────────────────────────────────────────────────
const UsersStateContext    = createContext<UsersStateValue | null>(null)
const UsersDispatchContext = createContext<UsersDispatchValue | null>(null)

// ─── Provider ─────────────────────────────────────────────────────────────────
export function UsersProvider({ children }: { children: ReactNode }) {
  // Mock data loaded exactly once here — useState initialiser only runs on mount
  const [users, setUsers]         = useState<UserRecord[]>(sanitizeUsers(rawUsers))
  const [updatedIds, setUpdatedIds] = useState<Set<string>>(new Set())

  /**
   * updateUser — stable reference thanks to useCallback + functional updaters.
   *
   * We use setUsers(prev => ...) instead of closing over `users` directly.
   * This means the function has NO external state dependencies, making
   * deps=[] completely safe.  The reference is created ONCE and never changes.
   */
  const updateUser = useCallback((id: string, patch: UserPatch) => {
    // Assessment requirement: role cannot be empty or unknown
    if (patch.role !== undefined && !VALID_ROLES.includes(patch.role)) {
    alert(`Invalid role: "${patch.role}". Allowed values: ${VALID_ROLES.join(', ')}.`)
    return
    }
    // Assessment requirement: status must be one of the predefined options
    if (patch.status !== undefined && !VALID_STATUSES.includes(patch.status)) {
    alert(`Invalid status: "${patch.status}". Allowed values: ${VALID_STATUSES.join(', ')}.`)
    return
    }

    // Immutably patch only the matching user; all other items are unchanged
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)))
    // Mark row for amber highlight
    setUpdatedIds((prev) => new Set(prev).add(id))
  }, []) // [] safe — functional updater pattern, no closed-over state

  /**
   * useMemo on each context value object.
   * Without this, every time UsersProvider re-renders it would produce a new
   * object reference, forcing ALL consumers to re-render even if data
   * hasn't changed.
   */
  const stateValue = useMemo<UsersStateValue>(
    () => ({ users, updatedIds }),
    [users, updatedIds]
  )

  const dispatchValue = useMemo<UsersDispatchValue>(
    () => ({ updateUser }),
    [updateUser] // updateUser never changes → this memo fires exactly once
  )

  return (
    <UsersStateContext.Provider value={stateValue}>
      <UsersDispatchContext.Provider value={dispatchValue}>
        {children}
      </UsersDispatchContext.Provider>
    </UsersStateContext.Provider>
  )
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

/** Hook for components that DISPLAY user data */
// eslint-disable-next-line react-refresh/only-export-components
export function useUsersState(): UsersStateValue {
  const ctx = useContext(UsersStateContext)
  if (!ctx) throw new Error('useUsersState must be called inside <UsersProvider>')
  return ctx
}

/** Hook for components that only CALL updateUser — never re-renders from data changes */
// eslint-disable-next-line react-refresh/only-export-components
export function useUsersDispatch(): UsersDispatchValue {
  const ctx = useContext(UsersDispatchContext)
  if (!ctx) throw new Error('useUsersDispatch must be called inside <UsersProvider>')
  return ctx
}
