import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Heart, Minus, Plus, ShieldCheck, Truck, RotateCcw, ArrowLeft } from 'lucide-react'
import Navbar from './Navbar'
import Footer from './Footer'
import ProductCard from './ProductCard'
import SafeImage from './SafeImage'
import { useStore } from '../context/StoreContext'
import {
  api,
  formatPrice,
  getProductBrand,
  getProductStock,
  getProductTitle,
} from '../utils/api'

function Productview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { products, addToCart, toggleWishlist, isInWishlist } = useStore()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const [wishing, setWishing] = useState(false)

  useEffect(
    function () {
      async function loadProduct() {
        try {
          setLoading(true)
          const res = await api.get('/products/' + id)
          setProduct(res.data)
          setError('')
          setQuantity(1)
        } catch {
          setProduct(null)
          setError('Product not found.')
        } finally {
          setLoading(false)
        }
      }

      loadProduct()
    },
    [id]
  )

  const related = []
  if (product) {
    for (let i = 0; i < products.length; i++) {
      const item = products[i]
      if (item.category === product.category && String(item.id) !== String(product.id)) {
        related.push(item)
        if (related.length === 4) break
      }
    }
  }

  const title = getProductTitle(product)
  const brand = getProductBrand(product)
  const stock = getProductStock(product)
  const price = product ? Number(product.price) || 0 : 0
  const wished = product ? isInWishlist(product.id) : false
  const categoryPath = product ? '/' + String(product.category || '').toLowerCase() : '/'

  async function handleAdd() {
    if (!product || stock === 0) return
    setAdding(true)
    const result = await addToCart(product, quantity)
    setAdding(false)
    if (result && result.requiresAuth) navigate('/login')
  }

  async function handleWish() {
    if (!product) return
    setWishing(true)
    const result = await toggleWishlist(product)
    setWishing(false)
    if (result && result.requiresAuth) navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
        {loading ? (
          <p className="py-20 text-center text-sm text-slate-500">Loading product...</p>
        ) : error || !product ? (
          <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <h1 className="font-display text-2xl font-bold text-slate-900">Product not found</h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <Link
              to="/"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
          </div>
        ) : (
          <>
            <nav className="mb-6 flex items-center gap-2 text-xs text-slate-500">
              <Link to="/" className="hover:text-slate-900">
                Home
              </Link>
              <span>/</span>
              <Link to={categoryPath} className="hover:text-slate-900">
                {product.category}
              </Link>
              <span>/</span>
              <span className="truncate font-medium text-slate-900">{title}</span>
            </nav>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <div className="aspect-[4/3] w-full bg-slate-100">
                    <SafeImage
                      src={product.image}
                      alt={title}
                      category={product.category}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
                <p className="text-xs font-medium text-slate-500">
                  {brand} · {product.category}
                </p>

                <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                  {title}
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {product.description || product.category + ' product with 1-year warranty.'}
                </p>

                <div className="mt-6 flex items-baseline justify-between border-t border-slate-100 pt-6">
                  <div>
                    <p className="font-display text-3xl font-extrabold text-slate-900">
                      {formatPrice(price)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Includes taxes</p>
                  </div>
                  <p
                    className={
                      stock === 0
                        ? 'text-xs font-semibold text-rose-600'
                        : stock <= 5
                          ? 'text-xs font-semibold text-amber-700'
                          : 'text-xs font-semibold text-emerald-700'
                    }
                  >
                    {stock === 0
                      ? 'Out of stock'
                      : stock <= 5
                        ? 'Low stock (' + stock + ' left)'
                        : 'In stock'}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-6">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Quantity</p>
                    <div className="mt-2 inline-flex items-center rounded-lg border border-slate-200 bg-white">
                      <button
                        type="button"
                        onClick={function () {
                          if (quantity > 1) setQuantity(quantity - 1)
                        }}
                        disabled={quantity <= 1}
                        className="flex h-10 w-10 items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold text-slate-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={function () {
                          if (quantity < stock) setQuantity(quantity + 1)
                        }}
                        disabled={quantity >= stock}
                        className="flex h-10 w-10 items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-xs font-medium text-slate-500">Total</p>
                    <p className="mt-1 font-display text-xl font-bold text-slate-900">
                      {formatPrice(price * quantity)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={adding || stock === 0}
                    className="h-11 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    {adding ? 'Adding...' : stock === 0 ? 'Out of stock' : 'Add to Cart'}
                  </button>
                  <button
                    type="button"
                    onClick={handleWish}
                    disabled={wishing}
                    className={
                      wished
                        ? 'inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-5 text-sm font-semibold text-rose-700 hover:bg-rose-100'
                        : 'inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50'
                    }
                  >
                    <Heart className={wished ? 'h-4 w-4 fill-current' : 'h-4 w-4'} />
                    {wished ? 'Saved' : 'Wishlist'}
                  </button>
                </div>

                <div className="mt-6 space-y-3 border-t border-slate-100 pt-6 text-xs text-slate-600">
                  <div className="flex items-center gap-2.5">
                    <Truck className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>Free delivery in 2-4 days</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>1-year warranty</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <RotateCcw className="h-4 w-4 shrink-0 text-slate-500" />
                    <span>7-day easy returns</span>
                  </div>
                </div>
              </div>
            </div>

            {related.length > 0 && (
              <section className="mt-16 border-t border-slate-200 pt-10">
                <div className="flex items-end justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    More in {product.category}
                  </h2>
                  <Link
                    to={categoryPath}
                    className="text-sm font-semibold text-blue-700 hover:text-blue-800"
                  >
                    View all
                  </Link>
                </div>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {related.map(function (item) {
                    return <ProductCard key={item.id} product={item} />
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default Productview
