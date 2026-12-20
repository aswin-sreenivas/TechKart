import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  User,
  LogOut,
  Package,
  LayoutDashboard,
} from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { formatPrice, getProductBrand, getProductTitle } from '../utils/api'
import SafeImage from './SafeImage'

const NAV_LINKS = [
  { label: 'Mobiles', to: '/mobiles' },
  { label: 'Laptops', to: '/laptops' },
  { label: 'Audio', to: '/audio' },
  { label: 'Watches', to: '/watches' },
  { label: 'Accessories', to: '/accessories' },
]

function Navbar() {
  const navigate = useNavigate()
  const { user, isAdmin, logout, products, cartCount, wishlistCount } = useStore()

  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  const trimmedQuery = search.trim().toLowerCase()
  const matches = []
  if (trimmedQuery) {
    for (let i = 0; i < products.length; i++) {
      const item = products[i]
      const title = getProductTitle(item).toLowerCase()
      const cat = String(item.category || '').toLowerCase()
      const brand = getProductBrand(item).toLowerCase()
      if (
        title.indexOf(trimmedQuery) !== -1 ||
        cat.indexOf(trimmedQuery) !== -1 ||
        brand.indexOf(trimmedQuery) !== -1
      ) {
        matches.push(item)
        if (matches.length === 6) break
      }
    }
  }

  function handleOpenProduct(id) {
    setSearchOpen(false)
    setSearch('')
    navigate('/product/' + id)
  }

  function handleSignOut() {
    setAccountOpen(false)
    setMobileMenuOpen(false)
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        <Link
          to="/"
          className="shrink-0 whitespace-nowrap font-display text-xl font-extrabold tracking-tight text-slate-900"
        >
          TechKart
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map(function (link) {
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={function ({ isActive }) {
                  if (isActive) {
                    return 'shrink-0 whitespace-nowrap border-b-2 border-blue-700 py-1 text-sm font-medium text-slate-900'
                  }
                  return 'shrink-0 whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }}
              >
                {link.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={function () {
              setSearchOpen(!searchOpen)
            }}
            aria-label="Search products"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            {searchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-slate-900 px-1 text-[10px] font-semibold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={function () {
                  setAccountOpen(!accountOpen)
                }}
                className="flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                  {(user.name || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[100px] truncate">{user.name}</span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-2.5">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <div className="py-1">
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={function () {
                          setAccountOpen(false)
                        }}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <LayoutDashboard className="h-4 w-4 text-slate-500" />
                        Admin Panel
                      </Link>
                    )}
                    <Link
                      to="/orders"
                      onClick={function () {
                        setAccountOpen(false)
                      }}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Package className="h-4 w-4 text-slate-500" />
                      My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={function () {
                        setAccountOpen(false)
                      }}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Heart className="h-4 w-4 text-slate-500" />
                      Saved Items
                    </Link>
                  </div>
                  <div className="border-t border-slate-100 pt-1">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0 sm:flex"
            >
              <User className="h-4 w-4" />
              Sign In
            </Link>
          )}

          <Link
            to="/cart"
            className="flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-3.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            {cartCount > 0 && <span className="text-slate-300">({cartCount})</span>}
          </Link>

          <button
            type="button"
            onClick={function () {
              setMobileMenuOpen(!mobileMenuOpen)
            }}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-3xl px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                autoFocus
                type="search"
                value={search}
                onChange={function (e) {
                  setSearch(e.target.value)
                }}
                placeholder="Search products..."
                className="h-11 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={function () {
                    setSearch('')
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Clear
                </button>
              )}
            </div>

            {trimmedQuery && (
              <div className="mt-3">
                {matches.length > 0 ? (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                    {matches.map(function (product) {
                      return (
                        <button
                          key={product.id}
                          type="button"
                          onClick={function () {
                            handleOpenProduct(product.id)
                          }}
                          className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-slate-50"
                        >
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            <SafeImage
                              src={product.image}
                              alt={getProductTitle(product)}
                              category={product.category}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {getProductTitle(product)}
                            </p>
                            <p className="text-xs text-slate-500">
                              {product.category} · {getProductBrand(product)}
                            </p>
                          </div>
                          <p className="shrink-0 text-sm font-semibold text-slate-900">
                            {formatPrice(product.price)}
                          </p>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <p className="py-4 text-center text-sm text-slate-500">
                    No products found for &ldquo;{search}&rdquo;.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden">
          <nav className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={function () {
                setMobileMenuOpen(false)
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Home
            </Link>
            {NAV_LINKS.map(function (link) {
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={function () {
                    setMobileMenuOpen(false)
                  }}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {user ? (
              <div className="space-y-1">
                <p className="px-3 pb-1 text-xs text-slate-500">
                  Logged in as <span className="font-semibold text-slate-900">{user.name}</span>
                </p>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={function () {
                      setMobileMenuOpen(false)
                    }}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
                  >
                    Admin Panel
                  </Link>
                )}
                <Link
                  to="/orders"
                  onClick={function () {
                    setMobileMenuOpen(false)
                  }}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  My Orders
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={function () {
                    setMobileMenuOpen(false)
                  }}
                  className="flex-1 rounded-lg border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={function () {
                    setMobileMenuOpen(false)
                  }}
                  className="flex-1 rounded-lg bg-slate-900 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Navbar
