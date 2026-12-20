import { Menu } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'

// Top header bar inside the admin panel
function Navbar(props) {
  const location = useLocation()
  const store = useStore()
  const user = store.user

  let section = 'Dashboard'
  if (location.pathname === '/admin/products') {
    section = 'Products'
  } else if (location.pathname === '/admin/orders') {
    section = 'Orders'
  } else if (location.pathname === '/admin/users') {
    section = 'Users'
  }

  const adminName = user && user.name ? user.name : 'Admin'
  const adminEmail = user && user.email ? user.email : 'Administrator'

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={props.onMenuOpen}
          aria-label="Open menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav className="flex items-center gap-2 text-sm">
          <Link to="/admin" className="text-slate-500 hover:text-slate-900">
            Admin
          </Link>
          <span className="text-slate-300">/</span>
          <span className="truncate font-semibold text-slate-900">{section}</span>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold leading-tight text-slate-900">{adminName}</p>
          <p className="text-xs text-slate-500">{adminEmail}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
          {adminName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  )
}

export default Navbar