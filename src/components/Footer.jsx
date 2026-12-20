import { Link } from 'react-router-dom'
import { CATEGORY_LIST } from '../utils/media'

// Website footer shown at the bottom of user pages
function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              to="/"
              className="inline-block font-display text-xl font-bold tracking-tight text-slate-900"
            >
              TechKart
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
              Online store for phones, laptops, headphones, smartwatches, and accessories.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Shop</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              {CATEGORY_LIST.map(function (cat) {
                return (
                  <li key={cat.slug}>
                    <Link to={cat.path} className="hover:text-slate-900">
                      {cat.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Account</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>
                <Link to="/cart" className="hover:text-slate-900">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-slate-900">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-slate-900">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-slate-900">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© 2026 TechKart. All rights reserved.</p>
          <p>Free delivery · 7-day returns · 1-year warranty</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
