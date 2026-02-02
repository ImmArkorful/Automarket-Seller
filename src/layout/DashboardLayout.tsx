import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export const DashboardLayout = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-secondary" />
            <div className="flex flex-col">
              <span className="font-semibold text-slate-900">AutoMarket</span>
              <span className="text-xs text-slate-500">Seller Portal</span>
            </div>
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) =>
              `block rounded-full px-4 py-2 text-sm font-medium ${
                isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/dashboard/cars"
            className={({ isActive }) =>
              `block rounded-full px-4 py-2 text-sm font-medium ${
                isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            Cars
          </NavLink>
          <NavLink
            to="/dashboard/catalog"
            className={({ isActive }) =>
              `block rounded-full px-4 py-2 text-sm font-medium ${
                isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            Catalog
          </NavLink>
        </nav>
        <div className="px-4 py-4 border-t border-slate-200 text-sm text-slate-600 space-y-1">
          <div className="font-medium">{user?.businessName ?? 'Your business'}</div>
          <div className="text-xs text-slate-500">{user?.email}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 inline-flex items-center rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col">
        <header className="h-16 border-b border-slate-200 bg-white px-6 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Seller dashboard</h1>
        </header>
        <section className="flex-1 p-6">
          <Outlet />
        </section>
      </main>
    </div>
  )
}

