/**
 * UserManagementTable.tsx  —  Orchestrator component
 *
 * Single responsibility: wire the TanStack table instance to sub-components.
 *
 * What this component owns:
 *   1. Context subscriptions (useUsersState / useUsersDispatch)
 *   2. TanStack table instance (columns, filter fns, sort, visibility)
 *   3. Local UI state: columnFilters, sorting, expandedRows,
 *      editingCell, columnVisibility
 *   4. All stable useCallback handlers — passed as props to memoised children
 *
 * What this component does NOT own:
 *   – Toolbar JSX        → TableToolbar
 *   – <thead> JSX        → TableHeader
 *   – User <tr> JSX      → UserRow
 *   – Projects panel JSX → ProjectsPanel
 *   – Empty state JSX    → EmptyState
 *
 * Re-render strategy:
 *   useUsersState()       → re-renders this component when user data changes
 *   useUsersDispatch()    → stable ref, does NOT cause re-renders here
 *   useCallback handlers  → stable, so React.memo children skip re-renders
 *   Fragment key={row.id} → correct React key on sibling <tr> pairs
 */

import type { RankingInfo } from '@tanstack/match-sorter-utils'
import type {
  ColumnFiltersState,
  FilterFn,
  PaginationState,
  SortingState,
  VisibilityState,
} from '@tanstack/react-table'
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { Fragment, useCallback, useState } from 'react'

import { useUsersState, useUsersDispatch } from '../../features/users/UsersContext'
import type { EditingField, UserRole, UserStatus } from '../../features/users/types'
import { fuzzyFilter } from './filterSort'
import { userColumns } from './Columns'
import EmptyState from './EmptyState'
import ProjectsPanel from './ProjectsPanel'
import TableHeader from './TableHeader'
import TablePagination from './TablePagination'
import TableToolbar from './TableToolbar'
import UserRow from './UserRow'

// Extend TanStack's module to register our custom fuzzy filter function
declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

export default function UserManagementTable() {
  // ─── Context subscriptions ──────────────────────────────────────────────
  // Reads: re-renders when the user list or updatedIds set changes
  const { users, updatedIds } = useUsersState()
  // Writes: stable reference — subscribing here doesn't increase re-renders
  const { updateUser } = useUsersDispatch()

  // ─── Local UI state ─────────────────────────────────────────────────────
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [sorting, setSorting]             = useState<SortingState>([])
  const [expandedRows, setExpandedRows]   = useState<Set<string>>(new Set())
  // { rowId, field } of the cell currently in edit mode; null = no active edit
  const [editingCell, setEditingCell]     = useState<{ rowId: string; field: EditingField } | null>(null)
  // ID column hidden from view — it's only needed for keying and context lookups
  const [columnVisibility]               = useState<VisibilityState>({ id: false })
  // Pagination: pageIndex is 0-based internally; pageSize defaults to 50
  const [pagination, setPagination]      = useState<PaginationState>({ pageIndex: 0, pageSize: 15 })

  // ─── TanStack table instance ─────────────────────────────────────────────
  // data=users is a stable ref from context state; userColumns is a module const
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: users,
    columns: userColumns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { columnFilters, sorting, columnVisibility, pagination },
    onColumnFiltersChange: setColumnFilters,

    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    globalFilterFn: fuzzyFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    // getPaginationRowModel must come AFTER getFilteredRowModel and getSortedRowModel
    // so it slices the already-filtered+sorted rows into pages
    getPaginationRowModel: getPaginationRowModel(),
    // Changing filters auto-resets to page 1 — prevents landing on an empty page
    autoResetPageIndex: true,
  })

  // ─── Stable callbacks (useCallback) ──────────────────────────────────────
  // Stable refs are critical here — UserRow and ProjectsPanel are React.memo'd.
  // If these were plain functions they'd be recreated every render, defeating memo.

  /** Open or close a row's ProjectsPanel */
  const handleToggleExpand = useCallback((rowId: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      if (next.has(rowId)) {
        next.delete(rowId)
      } else {
        next.add(rowId)
      }
      return next
    })
  }, [])

  /** Enter edit mode for a specific row + field */
  const handleStartEdit = useCallback((rowId: string, field: EditingField) => {
    setEditingCell({ rowId, field })
  }, [])

  /** Exit edit mode without saving (triggered by blur) */
  const handleStopEdit = useCallback(() => {
    setEditingCell(null)
  }, [])

  /**
   * Validate and persist an inline edit through context.
   * updateUser is stable (useCallback [] in context), so this dep array is safe.
   */
  const handleCommit = useCallback(
    (userId: string, field: EditingField, value: string) => {
      if (field === 'role'   && value) updateUser(userId, { role:   value as UserRole   })
      if (field === 'status' && value) updateUser(userId, { status: value as UserStatus })
      setEditingCell(null)
    },
    [updateUser]
  )

  /** Reset all active filters and return to page 1 */
  const handleClearFilters = useCallback(() => {
    table.resetColumnFilters()
    table.setPageIndex(0)
  }, [table])

  /** Forward role filter changes from TableToolbar to the TanStack column */
  const handleRoleFilterChange = useCallback((value: string) => {
    table.getColumn('role')?.setFilterValue(value || undefined)
  }, [table])

  /** Forward status filter changes from TableToolbar to the TanStack column */
  const handleStatusFilterChange = useCallback((value: string) => {
    table.getColumn('status')?.setFilterValue(value || undefined)
  }, [table])

  // ─── Derived display values ───────────────────────────────────────────────
  const roleFilter      = (table.getColumn('role')?.getFilterValue()   as string) ?? ''
  const statusFilter    = (table.getColumn('status')?.getFilterValue() as string) ?? ''
  const hasFilters      = !!(roleFilter || statusFilter)
  const filteredCount   = table.getFilteredRowModel().rows.length
  const visibleColCount = table.getVisibleLeafColumns().length

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col">
      {/* Table card — contains toolbar, headers, and rows */}
      <div className="overflow-hidden  rounded-tr-xl rounded-tl-lg border border-slate-200 bg-white shadow-sm">

      {/* Filter bar — re-renders only when filter state changes */}
      <TableToolbar
        roleFilter={roleFilter}
        onRoleFilterChange={handleRoleFilterChange}
        statusFilter={statusFilter}
        onStatusFilterChange={handleStatusFilterChange}
        hasFilters={hasFilters}
        filteredCount={filteredCount}
        totalCount={users.length}
        onClear={handleClearFilters}
      />

      {/* Table — horizontal scroll on narrow viewports */}
      <div className="overflow-x-auto" role="region" aria-label="User table, scrollable">
        <table
          className="min-w-full min-w-[520px] table-fixed divide-y divide-slate-200"
          role="table"
          aria-label="User management table"
        >
          {/* Sortable column headers */}
          <TableHeader headerGroups={table.getHeaderGroups()} />

          <tbody className="divide-y divide-slate-100 bg-white">
            {table.getRowModel().rows.length === 0 ? (
              // Shown when filters produce zero results
              <EmptyState
                colSpan={visibleColCount + 1}
                hasFilters={hasFilters}
                onClear={handleClearFilters}
              />
            ) : (
              table.getRowModel().rows.map((row) => {
                const isExpanded   = expandedRows.has(row.id)
                const wasEdited    = updatedIds.has(row.original.id)
                // Editing state is scoped to this row only
                const editingField = editingCell?.rowId === row.id
                  ? editingCell.field
                  : null

                return (
                  // React.Fragment with key is REQUIRED when each iteration
                  // renders two sibling <tr> elements (user row + projects panel).
                  // Using <> shorthand here would lose the key and cause warnings.
                  <Fragment key={row.id}>
                    <UserRow
                      row={row}
                      isExpanded={isExpanded}
                      wasEdited={wasEdited}
                      editingField={editingField}
                      visibleColCount={visibleColCount}
                      onToggleExpand={handleToggleExpand}
                      onStartEdit={handleStartEdit}
                      onStopEdit={handleStopEdit}
                      onCommit={handleCommit}
                    />
                    {/* Projects panel is only mounted while the row is expanded */}
                    {isExpanded && (
                      <ProjectsPanel
                        projects={row.original.projects}
                        colSpan={visibleColCount}
                        wasEdited={wasEdited}
                      />
                    )}
                  </Fragment>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      </div>

      {/* Pagination bar — sticky above footer, outside table card so sticky works correctly */}
      <TablePagination table={table} />
    </div>
  )
}