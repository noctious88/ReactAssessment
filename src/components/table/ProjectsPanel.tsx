/**
 * ProjectsPanel.tsx
 *
 * Nested projects view that slides open below a user row when expanded.
 * Two responsive layouts:
 *   – Mobile (<sm): card list       — avoids horizontal overflow on small screens
 *   – Desktop (sm+): mini sub-table — Name, Priority, Active columns
 *
 * Wrapped in React.memo because the `projects` array reference only changes
 * when updateUser() is called for THIS specific user.  All other table
 * interactions (filter, sort, other rows expanding) skip re-rendering here.
 */

import { memo } from 'react'
import type { UserProject } from '../../features/users/types'

/** Tailwind badge classes keyed by priority level */
const priorityCls: Record<string, string> = {
  High:   'bg-red-100 text-red-700',
  Medium: 'bg-amber-100 text-amber-700',
  Low:    'bg-slate-100 text-slate-600',
}

type Props = {
  projects: UserProject[]
  /**
   * colSpan for the panel cell — must equal the number of visible data columns
   * so the panel spans the full table width (excluding the expand-toggle col).
   */
  colSpan: number
  wasEdited: boolean
}

const ProjectsPanel = memo(function ProjectsPanel({ projects, colSpan, wasEdited }: Props) {
  const safeProjects = Array.isArray(projects) ? projects : []

  return (
    <tr>
      {/* Spacer aligns with the expand-toggle column header */}
      <td className="p-0" />

      <td colSpan={colSpan} className={`px-3 pb-4 pt-2 sm:px-6 ${wasEdited ? 'bg-amber-50' : 'bg-slate-50'}`}>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Projects ({safeProjects.length})
        </p>

        {/* ── Mobile: card list ── */}
        <div className="flex flex-col gap-1.5 sm:hidden">
          {safeProjects.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2"
            >
              <span className="text-sm font-medium text-slate-800">{p.name}</span>
              <div className="flex shrink-0 items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${priorityCls[p.priority]}`}>
                  {p.priority}
                </span>
                <span className={`text-xs font-medium ${p.active ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {p.active ? '✓' : '✗'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Desktop: nested table ── */}
        <div className="hidden overflow-hidden rounded-lg border border-slate-200 sm:block">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-white">
              <tr>
                {['Name', 'Priority', 'Active'].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {safeProjects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-2 font-medium text-slate-800">{p.name}</td>
                  <td className="px-4 py-2">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${priorityCls[p.priority]}`}>
                      {p.priority}
                    </span>
                  </td>
                  <td className={`px-4 py-2 text-xs font-medium ${p.active ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {p.active ? '✓ Active' : '✗ Inactive'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </td>
    </tr>
  )
})

export default ProjectsPanel
