/**
 * TablePagination.tsx
 *
 * Full pagination bar powered entirely by TanStack Table's built-in API.
 * All values and handlers come directly from the table instance — no local
 * state lives here, making this a pure display component.
 *
 * Controls rendered (left → right on desktop, stacked on mobile):
 *   ← Prev   |  Page X of Y  |  Go-to-page input  |  Page size select  |  Next →
 *   Total record count shown on the far right.
 *
 * TanStack API used:
 *   table.getCanPreviousPage()   – disable ← button on first page
 *   table.getCanNextPage()       – disable → button on last page
 *   table.previousPage()         – go back one page
 *   table.nextPage()             – go forward one page
 *   table.getPageCount()         – total number of pages
 *   table.setPageIndex(n)        – jump to a specific page (0-based internally)
 *   table.setPageSize(n)         – change rows per page
 *   table.getState().pagination  – read current { pageIndex, pageSize }
 *   table.getFilteredRowModel()  – total filtered row count for the record tally
 */

import type { Table } from '@tanstack/react-table'
import type { UserRecord } from '../../features/users/types'

const PAGE_SIZES = [10, 50, 100, 200, 300] as const

/** Shared button style — disabled state handled via props */
function PageBtn({
  onClick,
  disabled,
  children,
  label,
}: {
  onClick: () => void
  disabled: boolean
  children: React.ReactNode
  label: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={[
        'inline-flex items-center rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
        disabled
          ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300'
          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

type Props = {
  /** The TanStack table instance — all pagination state and actions come from here */
  table: Table<UserRecord>
}

export default function TablePagination({ table }: Props) {
  const { pageIndex, pageSize } = table.getState().pagination
  const pageCount               = table.getPageCount()
  // 1-based page number for display
  const currentPage             = pageIndex + 1
  const totalFiltered           = table.getFilteredRowModel().rows.length

  return (//bg-white shadow-sm
    <div className="sticky bottom-[50px] z-20 mb-4 flex flex-col gap-3 rounded-b-xl shadow-sm border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-white/90 sm:flex-row sm:items-center sm:justify-between sm:px-6">

      {/* ── Left cluster: Prev / page indicator / Next ─────────── */}
      <div className="flex flex-wrap items-center gap-2">
        <PageBtn
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
          label="Previous page"
        >
          ← Prev
        </PageBtn>

        {/* Current page / total pages badge */}
        <span className="select-none whitespace-nowrap text-sm text-slate-600">
          Page{' '}
          <span className="font-semibold text-slate-900">{currentPage}</span>
          {' '}of{' '}
          <span className="font-semibold text-slate-900">{pageCount}</span>
        </span>

        <PageBtn
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
          label="Next page"
        >
          Next →
        </PageBtn>
      </div>

      {/* ── Right cluster: Go-to-page / page size / total count ── */}
      <div className="flex flex-wrap items-center gap-3">

        {/* Go-to-page — clamps input to valid range on commit */}
        <label className="flex items-center gap-1.5 text-sm text-slate-600">
          Go to page
          <input
            type="number"
            min={1}
            max={pageCount || 1}
            defaultValue={currentPage}
            // key forces a re-render and resets defaultValue when page changes
            // externally (e.g. prev/next buttons), preventing stale display
            key={currentPage}
            onChange={(e) => {
              const val = Number(e.target.value)
              if (val >= 1 && val <= pageCount) {
                // TanStack uses 0-based page indexes internally
                table.setPageIndex(val - 1)
              }
            }}
            className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-center text-sm text-slate-800 shadow-sm focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-200"
            aria-label="Go to page number"
          />
        </label>

        {/* Page size selector */}
        <label className="flex items-center gap-1.5 text-sm text-slate-600">
          Show
          <select
            value={pageSize}
            onChange={(e) => {
              // Changing page size resets to page 1 automatically in TanStack
              table.setPageSize(Number(e.target.value))
            }}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-700 shadow-sm focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-200"
            aria-label="Rows per page"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          per page
        </label>

        {/* Total record count — reflects filtered total, not raw 250 */}
        <span className="whitespace-nowrap text-sm text-slate-500">
          {totalFiltered.toLocaleString()} record{totalFiltered !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  )
}
