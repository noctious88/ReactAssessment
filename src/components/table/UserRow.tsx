/**
 * UserRow.tsx
 *
 * Renders a single user <tr> with inline-edit support for Role and Status.
 *
 * ── Inline editing flow ────────────────────────────────────────────────────
 *   1. User clicks a Role or Status cell
 *      → onStartEdit(rowId, field) fires in UserManagementTable
 *      → editingField prop updates for THIS row only
 *   2. A <select> replaces the cell text with autoFocus
 *   3. User selects a new value
 *      → onChange → onCommit(userId, field, value)
 *      → UserManagementTable calls updateUser() from dispatch context
 *      → Context patches the record + adds ID to updatedIds (amber highlight)
 *   4. User clicks away (blur)
 *      → onStopEdit() exits edit mode
 *
 * ── Re-render strategy ────────────────────────────────────────────────────
 *   Wrapped in React.memo so this row only re-renders when:
 *     - Its user data changes (updateUser was called for this user)
 *     - isExpanded changes (expand toggle clicked on this row)
 *     - wasEdited changes (first edit applied to this user)
 *     - editingField changes (edit started/stopped on this row)
 *     - Stable callbacks never change → they don't trigger re-renders
 */

import { memo } from 'react'
import { flexRender } from '@tanstack/react-table'
import type { Row } from '@tanstack/react-table'
import type { UserRecord, UserRole, UserStatus, EditingField } from '../../features/users/types'

// Options at module level — zero allocation overhead per render
const ROLES: UserRole[]     = ['Admin', 'Editor', 'Viewer']
const STATUSES: UserStatus[] = ['Active', 'Inactive']

type Props = {
  row: Row<UserRecord>
  /** Whether this row's ProjectsPanel is currently open */
  isExpanded: boolean
  /** Whether updateUser has been called for this user this session */
  wasEdited: boolean
  /** Which field is in edit mode for THIS row, or null */
  editingField: EditingField | null
  /** Total visible data columns — passed to ProjectsPanel for colSpan */
  visibleColCount: number
  onToggleExpand: (rowId: string) => void
  onStartEdit: (rowId: string, field: EditingField) => void
  onStopEdit: () => void
  onCommit: (userId: string, field: EditingField, value: string) => void
}

const UserRow = memo(function UserRow({
  row,
  isExpanded,
  wasEdited,
  editingField,
  onToggleExpand,
  onStartEdit,
  onStopEdit,
  onCommit,
}: Props) {
  const user        = row.original
  const projects = Array.isArray(user.projects) ? user.projects : []
  const hasProjects = projects.length > 0

  return (
    <tr
      onClick={() => hasProjects && onToggleExpand(row.id)}
      className={[
        'transition-colors',
        hasProjects ? 'cursor-pointer' : '',
        isExpanded  ? wasEdited ? 'border-l-2 border-l-amber-400 bg-amber-50': 'bg-slate-50'    : 'hover:bg-slate-50',
        // Amber left border signals this row was edited this session
        wasEdited ? 'border-l-2 border-l-amber-400 bg-amber-50' : '',
      ].join(' ')}
    >
      {/* ── Expand toggle ──────────────────────────────────────────────── */}
      <td className="w-10 px-2 py-2.5 text-center sm:px-3 sm:py-3">
        {hasProjects ? (
          <span
            className="inline-flex h-6 w-6 items-center justify-center rounded text-xs text-slate-400"
            aria-label={isExpanded ? 'Collapse projects' : `Expand projects for ${user.name}`}
          >
            {isExpanded ? '▾' : '▸'}
          </span>
        ) : (
          /* Spacer keeps column width stable for rows without projects */
          <span className="inline-block h-6 w-6" />
        )}
      </td>

      {/* ── Data cells ─────────────────────────────────────────────────── */}
      {row.getVisibleCells().map((cell) => {
        const colId = cell.column.id

        // ── Name: stacks email below on mobile ─────────────────────────
        if (colId === 'name') {
          return (
            <td key={cell.id} className="w-[16rem] px-3 py-2.5 sm:px-4 sm:py-3">
              <div className="truncate text-sm font-medium text-slate-900" title={user.name}>{user.name}</div>
              {/* Email column is hidden on mobile — shown here instead */}
              <div className="mt-0.5 truncate text-xs text-slate-500 sm:hidden" title={user.email}>{user.email}</div>
            </td>
          )
        }

        // ── Email: hidden on mobile (shown stacked under name) ──────────
        if (colId === 'email') {
          return (
            <td
              key={cell.id}
              className="hidden w-[20rem] px-3 py-2.5 text-sm text-slate-600 sm:table-cell sm:px-4 sm:py-3"
            >
              <div className="truncate" title={user.email}>{user.email}</div>
            </td>
          )
        }

        // ── Role: inline-editable select or readable label ──────────────
        if (colId === 'role') {
          const isEditing = editingField === 'role'
          return (
            <td
              key={cell.id}
              className="w-[11rem] px-3 py-2.5 sm:px-4 sm:py-3"
              onClick={(e) => {
                e.stopPropagation() // prevent row expand on cell click
                if (!isEditing) onStartEdit(row.id, 'role')
              }}
            >
              {isEditing ? (
                <select
                  autoFocus
                  defaultValue={user.role}
                  onChange={(e) => onCommit(user.id, 'role', e.target.value)}
                  onBlur={onStopEdit}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full rounded border border-cyan-400 bg-white px-2 py-1 text-sm text-slate-800 shadow focus:outline-none focus:ring-2 focus:ring-cyan-300"
                  aria-label={`Edit role for ${user.name}`}
                >
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              ) : (
                // ✎ pencil hint appears on hover to signal editability
                <span
                  className="group inline-flex w-full cursor-text items-center justify-between gap-1 rounded px-1.5 py-0.5 text-sm text-slate-700 hover:bg-cyan-50 hover:text-cyan-800"
                  title="Click to edit role"
                >
                  {user.role}
                  <span className="invisible text-[10px] text-cyan-400 group-hover:visible">✎</span>
                </span>
              )}
            </td>
          )
        }

        // ── Status: inline-editable badge or readonly badge ─────────────
        if (colId === 'status') {
          const isEditing = editingField === 'status'
          return (
            <td
              key={cell.id}
              className="w-[10rem] px-3 py-2.5 sm:px-4 sm:py-3"
              onClick={(e) => {
                e.stopPropagation()
                if (!isEditing) onStartEdit(row.id, 'status')
              }}
            >
              {isEditing ? (
                <select
                  autoFocus
                  defaultValue={user.status}
                  onChange={(e) => onCommit(user.id, 'status', e.target.value)}
                  onBlur={onStopEdit}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full rounded border border-cyan-400 bg-white px-2 py-1 text-sm text-slate-800 shadow focus:outline-none focus:ring-2 focus:ring-cyan-300"
                  aria-label={`Edit status for ${user.name}`}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              ) : (
                <span
                  className={[
                    'group inline-flex w-full cursor-text items-center justify-between gap-1 rounded-full px-2 py-0.5 text-xs font-semibold sm:px-2.5 sm:py-1',
                    user.status === 'Active'
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      : 'bg-slate-200 text-slate-600 hover:bg-slate-300',
                  ].join(' ')}
                  title="Click to edit status"
                >
                  {user.status}
                  <span className="invisible text-[10px] opacity-60 group-hover:visible">✎</span>
                </span>
              )}
            </td>
          )
        }

        // ── Default: TanStack built-in cell renderer ────────────────────
        return (
          <td key={cell.id} className="px-3 py-2.5 text-sm text-slate-700 sm:px-4 sm:py-3">
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        )
      })}
    </tr>
  )
})

export default UserRow
