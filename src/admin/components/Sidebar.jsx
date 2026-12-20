import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  ExternalLink,
  LogOut,
  X,
} from 'lucide-react'
import { useStore } from '../../context/StoreContext'

const ADMIN_LINKS = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { name: 'Products', path: '/admin/products', icon: Package, end: false },
  { name: 'Orders', path: '/admin/orders', icon: ShoppingCart, end: false },
  { name: 'Users', path: '/admin/users', icon: Users, end: false },
]

// Left navigation sidebar for the admin panel
function Sidebar(props) {
  const navigate = useNavigate()
  const store = useStore()

  function handleClose() {
    if (props.onClose) {
      props.onClose()
    }
  }

  function handleLogout() {
    handleClose()
    store.logout()
    navigate('/login')
  }

  const content = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <Link
          to="/admin"
          onClick={handleClose}
          className="font-display text-lg font-extrabold tracking-tight text-white"
        >
          TechKart
        </Link>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {ADMIN_LINKS.map(function (item) {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={handleClose}
              className={function ({ isActive }) {
                if (isActive) {
                  return 'flex items-center gap-3 rounded-lg bg-blue-700 px-3 py-2.5 text-sm font-medium text-white'
                }
                return 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white'
              }}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="space-y-1 border-t border-slate-800 p-3">
        <Link
          to="/"
          onClick={handleClose}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          <span>Back to Store</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-300 hover:bg-rose-950/50 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-60 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {content}
      </aside>

      {props.open && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog">
          <div className="fixed inset-0 bg-slate-950/50" onClick={handleClose} />
          <aside className="relative z-10 h-full w-64 max-w-[80vw] shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}

export default Sidebar