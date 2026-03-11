export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-3 py-3 sm:px-6 lg:px-8">
        <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          User Management
        </h1>
        <p className="text-xs text-slate-500 sm:text-sm">Admin Dashboard</p>
      </div>
    </header>
  )
}
