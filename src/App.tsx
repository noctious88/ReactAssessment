/**
 * App.tsx
 *
 * Root component and application shell.
 *
 * <UsersProvider> is the outermost wrapper — it loads mock data once and
 * exposes it to the entire subtree via two split React contexts:
 *
 *   UsersStateContext    – user list + edited IDs  (re-renders change consumers)
 *   UsersDispatchContext – updateUser action       (stable, never re-renders)
 *
 * UserManagementTable consumes both contexts directly — no prop drilling.
 */
import { UsersProvider } from './features/users/UsersContext'
import UserManagementTable from './components/table/UserManagementTable'
import Header from './components/Header'
import Footer from './components/Footer'

function App() {
  return (
    // UsersProvider is the single place where mock data is loaded.
    // Every component inside can call useUsersState() or useUsersDispatch().
    <UsersProvider>
      <div className="flex min-h-screen flex-col bg-slate-100">
        <Header />

        <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          {/* No users prop — the table reads directly from UsersContext */}
          <UserManagementTable />
        </main>
        <Footer />
      </div>
    </UsersProvider>
  )
}

export default App