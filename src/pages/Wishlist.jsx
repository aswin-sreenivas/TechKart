import { Link, useNavigate } from 'react-router-dom'
import { Heart, Trash2, ShoppingBag } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import SafeImage from '../components/SafeImage'
import { useStore } from '../context/StoreContext'
import { formatPrice, getProductTitle } from '../utils/api'

// Wishlist page showing saved products
function Wishlist() {
  const navigate = useNavigate()
  const store = useStore()
  const user = store.user
  const wishlistItems = store.wishlistItems

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <Heart className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-slate-900">
            Sign in to view your wishlist
          </h1>
          <p className="mt-2 text-sm text-slate-600">Log in to see your saved items.</p>
          <button
            type="button"
            onClick={function () {
              navigate('/login')
            }}
            className="mt-6 h-11 rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Sign In
          </button>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
              Wishlist
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {wishlistItems.length} saved {wishlistItems.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          {wishlistItems.length > 1 && (
            <button
              type="button"
              onClick={store.moveAllWishlistToCart}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Move all to cart
            </button>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">
            <Heart className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
              Nothing saved yet
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Click the heart icon on any product to keep it here for later.
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex h-11 items-center rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {wishlistItems.map(function (item) {
              const title = getProductTitle(item)
              return (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <Link
                    to={'/product/' + item.id}
                    className="aspect-[4/3] w-full overflow-hidden bg-slate-100"
                  >
                    <SafeImage
                      src={item.image}
                      alt={title}
                      category={item.category}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs text-slate-500">{item.category}</p>
                    <Link
                      to={'/product/' + item.id}
                      className="mt-1 line-clamp-2 text-[15px] font-semibold text-slate-900 hover:text-blue-700"
                    >
                      {title}
                    </Link>
                    <p className="mt-auto pt-3 text-base font-bold text-slate-900">
                      {formatPrice(item.price)}
                    </p>

                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={function () {
                          store.moveWishlistToCart(item)
                        }}
                        className="h-9 flex-1 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        onClick={function () {
                          store.toggleWishlist(item)
                        }}
                        aria-label="Remove"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default Wishlist
