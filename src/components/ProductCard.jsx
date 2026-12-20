import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, Plus } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import {
  formatPrice,
  getProductBrand,
  getProductStock,
  getProductTitle,
} from '../utils/api'
import SafeImage from './SafeImage'

// Shows one product card on the home page and category pages
function ProductCard(props) {
  const product = props.product
  const navigate = useNavigate()
  const store = useStore()

  // Local loading states for the Add and Wishlist buttons
  const [adding, setAdding] = useState(false)
  const [wishing, setWishing] = useState(false)

  const title = getProductTitle(product)
  const brand = getProductBrand(product)
  const stock = getProductStock(product)
  const wished = store.isInWishlist(product.id)

  // Add 1 item of this product to the cart
  async function handleAdd(e) {
    e.preventDefault()
    if (stock === 0) return

    setAdding(true)
    const result = await store.addToCart(product, 1)
    setAdding(false)

    // Go to login page if user is not signed in
    if (result && result.requiresAuth) {
      navigate('/login')
    }
  }

  // Save or remove this product from wishlist
  async function handleWish(e) {
    e.preventDefault()
    setWishing(true)
    const result = await store.toggleWishlist(product)
    setWishing(false)

    if (result && result.requiresAuth) {
      navigate('/login')
    }
  }

  let stockText = null
  if (stock === 0) {
    stockText = <p className="text-xs font-medium text-rose-600">Out of stock</p>
  } else if (stock <= 5) {
    stockText = <p className="text-xs font-medium text-amber-700">Only {stock} left</p>
  }

  let addButtonText = 'Add'
  if (adding) {
    addButtonText = 'Adding'
  } else if (stock === 0) {
    addButtonText = 'Sold out'
  }

  let wishClass = 'absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm disabled:opacity-50 '
  if (wished) {
    wishClass = wishClass + 'text-rose-600'
  } else {
    wishClass = wishClass + 'text-slate-600 hover:text-rose-600'
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <Link to={'/product/' + product.id} className="block h-full w-full">
          <SafeImage
            src={product.image}
            alt={title}
            category={product.category}
            className="h-full w-full object-cover"
          />
        </Link>

        <button
          type="button"
          onClick={handleWish}
          disabled={wishing}
          aria-label="Wishlist"
          className={wishClass}
        >
          <Heart className={wished ? 'h-4 w-4 fill-current' : 'h-4 w-4'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-slate-500">
          {brand} · {product.category}
        </p>

        <Link to={'/product/' + product.id} className="mt-1">
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900 group-hover:text-blue-700">
            {title}
          </h3>
        </Link>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-base font-bold text-slate-900">
              {formatPrice(product.price)}
            </p>
            {stockText}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            disabled={adding || stock === 0}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{addButtonText}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
