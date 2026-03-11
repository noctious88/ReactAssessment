/**
 * TableHeader.tsx
 *
 * Renders the <thead> for the user table.
 * Sortable columns (Name, Email) show a ▲/▼/⇅ icon and toggle sort on click.
 * Non-sortable columns (Role, Status) have no click handler.
 *
 * Receives headerGroups from the TanStack table instance — no local state
 * here, so this only re-renders when sorting state changes in the parent.
 */

import { flexRender } from '@tanstack/react-table'
import type { HeaderGroup } from '@tanstack/react-table'
import type { UserRecord } from '../../features/users/types'

/** Maps TanStack's sort state to a readable indicator character */
const SORT_ICON = { asc: '▲', desc: '▼', false: '⇅' } as const

type Props = {
  headerGroups: HeaderGroup<UserRecord>[]
}

export default function TableHeader({ headerGroups }: Props) {
  return (
    <thead className="bg-slate-50">
      {headerGroups.map((hg) => (
        <tr key={hg.id}>
          {/* Fixed-width spacer for the expand/collapse toggle column */}
          <th className="w-10 px-2 py-2.5 sm:px-3 sm:py-3" aria-hidden="true" />

          {hg.headers.map((header) => {
            const canSort = header.column.getCanSort()
            const sorted  = header.column.getIsSorted()
            const colId = header.column.id

            return (
              <th
                key={header.id}
                scope="col"
                className={[
                  'px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide',
                  'text-slate-500 sm:px-4 sm:py-3',
                  colId === 'name' ? 'sm:w-[16rem]' : '',
                  colId === 'email' ? 'hidden sm:table-cell sm:w-[20rem]' : '',
                  colId === 'role' ? 'sm:w-[11rem]' : '',
                  colId === 'status' ? 'sm:w-[10rem]' : '',
                  // Sortable columns get pointer cursor + hover highlight
                  canSort
                    ? 'cursor-pointer select-none rounded hover:bg-slate-100 hover:text-slate-800 active:bg-slate-200'
                    : '',
                ].join(' ')}
                // TanStack returns undefined for non-sortable — safe to skip
                onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                // ARIA: screen readers announce the current sort direction
                aria-sort={
                  sorted === 'asc'  ? 'ascending'
                  : sorted === 'desc' ? 'descending'
                  : undefined
                }
              >
                <span className="inline-flex items-center gap-1">
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {/* Sort direction icon only on sortable columns */}
                  {canSort && (
                    <span className="text-[10px] text-slate-400">
                      {SORT_ICON[String(sorted) as keyof typeof SORT_ICON]}
                    </span>
                  )}
                </span>
              </th>
            )
          })}
        </tr>
      ))}
    </thead>
  )
}
