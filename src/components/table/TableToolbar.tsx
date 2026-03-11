/**
 * TableToolbar.tsx
 *
 * Filter bar rendered above the user table.
 * Contains: global search input, role dropdown, status dropdown,
 * a live user count, and a clear-filters button.
 *
 * Why a separate component?
 *   Isolates re-renders to this bar when filter state changes.
 *   The table rows below are not affected by toolbar re-renders.
 *
 * Receives all state + handlers as props from UserManagementTable,
 * which owns the TanStack table instance and filter state.
 */

import type { UserRole, UserStatus } from '../../features/users/types'

// Options defined at module level — never re-created on render
const ROLES: UserRole[]     = ['Admin', 'Editor', 'Viewer']
const STATUSES: UserStatus[] = ['Active', 'Inactive']

/** Shared Tailwind class string for every filter control */
const controlCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 ' +
  'placeholder:text-slate-400 shadow-sm focus:border-cyan-500 focus:outline-none ' +
  'focus:ring-2 focus:ring-cyan-200 sm:w-auto'

type Props = {
  roleFilter: string
  onRoleFilterChange: (value: string) => void
  statusFilter: string
  onStatusFilterChange: (value: string) => void
  hasFilters: boolean
  /** Count of rows after TanStack's filtered row model */
  filteredCount: number
  totalCount: number
  onClear: () => void
}

export default function TableToolbar({
  roleFilter,
  onRoleFilterChange,
  statusFilter,
  onStatusFilterChange,
  hasFilters,
  filteredCount,
  totalCount,
  onClear,
}: Props) {
  return (
    <div className="border-b border-slate-200 px-4 py-3 sm:px-6 sm:py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        {/* Title and live count */}
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Users</h2>
          <p className="truncate text-xs text-slate-500 sm:text-sm">
            {hasFilters
              ? `${filteredCount} of ${totalCount} users`
              : `${totalCount} total users`}
          </p>
        </div>

        {/* Controls — stacked on mobile, inline row on sm+ */}
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">

          
          {/* Role exact-match filter (equalsString filterFn set on the column def) */}
          <select
            value={roleFilter}
            onChange={(e) => onRoleFilterChange(e.target.value)}
            className={controlCls}
            aria-label="Filter by role"
          >
            <option value="">All Roles</option>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>

          {/* Status exact-match filter */}
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className={controlCls}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>

          {/* Clear button — only shown when at least one filter is active */}
          {hasFilters && (
            <button
              onClick={onClear}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 active:bg-slate-100 sm:w-auto"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
