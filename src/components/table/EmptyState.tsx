/**
 * EmptyState.tsx
 *
 * Shown inside <tbody> when TanStack's filtered row model returns 0 rows.
 * Spans the full table width and offers a "Clear filters" shortcut when
 * the empty state was caused by active filters rather than an empty dataset.
 */

type Props = {
  /** colSpan must match the total number of visible columns + 1 (expand toggle) */
  colSpan: number
  /** When true, shows a "Clear filters" link so the user isn't stuck */
  hasFilters: boolean
  onClear: () => void
}

export default function EmptyState({ colSpan, hasFilters, onClear }: Props) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-14 text-center text-sm text-slate-400"
      >
        <p className="text-2xl">🔍</p>
        <p className="mt-2 font-medium text-slate-500">No users found</p>
        {/* Only offer the clear shortcut when filters are the cause */}
        {hasFilters && (
          <button
            onClick={onClear}
            className="mt-3 text-sm text-cyan-600 underline-offset-2 hover:underline"
          >
            Clear filters
          </button>
        )}
      </td>
    </tr>
  )
}
