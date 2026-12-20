import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import SafeImage from '../components/SafeImage'
import { useStore } from '../context/StoreContext'
import { api, formatPrice, getProductTitle } from '../utils/api'

const PAYMENT_METHODS = ['UPI', 'Card', 'Cash on Delivery']

// Shopping cart and checkout page
function Cart() {
  const navigate = useNavigate()
  const store = useStore()
  const user = store.user
  const cartItems = store.cartItems
  const cartCount = store.cartCount

  // Coupon state
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [couponError, setCouponError] = useState('')

  // Checkout state
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)

  // Shipping form states
  const [fullName, setFullName] = useState(user && user.name ? user.name : '')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [pincode, setPincode] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [formError, setFormError] = useState('')

  // Calculate subtotal using a simple for loop
  let subtotal = 0
  for (let i = 0; i < cartItems.length; i++) {
    const price = Number(cartItems[i].price) || 0
    const qty = Number(cartItems[i].quantity) || 1
    subtotal = subtotal + price * qty
  }

  // Apply 10% coupon discount (max 5000)
  let discount = 0
  if (appliedCoupon === 'TECH10') {
    discount = Math.round(subtotal * 0.1)
    if (discount > 5000) {
      discount = 5000
    }
  }
  let total = subtotal - discount
  if (total < 0) {
    total = 0
  }

  function handleApplyCoupon(e) {
    e.preventDefault()
    const code = couponInput.trim().toUpperCase()
    if (!code) {
      setCouponError('Enter a promo code.')
      return
    }
    if (code === 'TECH10') {
      setAppliedCoupon('TECH10')
      setCouponError('')
      store.notify('Promo code TECH10 applied (10% off, up to ₹5,000).')
    } else {
      setAppliedCoupon('')
      setCouponError('Invalid code. Try TECH10.')
    }
  }

  // Save order into db.json / localStorage and clear the user cart
  async function handlePlaceOrder(e) {
    e.preventDefault()
    setFormError('')

    const cleanPin = pincode.trim()
    if (
      !fullName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      cleanPin.length !== 6 ||
      isNaN(Number(cleanPin))
    ) {
      setFormError('Fill all fields and enter a 6-digit PIN code.')
      return
    }

    const orderItems = []
    for (let i = 0; i < cartItems.length; i++) {
      const item = cartItems[i]
      orderItems.push({
        id: item.id,
        name: getProductTitle(item),
        category: item.category,
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        image: item.image || '',
      })
    }

    try {
      setPlacingOrder(true)
      const orderPayload = {
        id: 'TK-' + Math.floor(1050 + Math.random() * 8900),
        userId: user.id,
        customerName: user.name,
        customerEmail: user.email,
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          pincode: cleanPin,
        },
        paymentMethod: paymentMethod,
        items: orderItems,
        subtotal: subtotal,
        discount: discount,
        shipping: 0,
        total: total,
        coupon: appliedCoupon || '',
        status: 'Pending',
        createdAt: new Date().toISOString(),
      }

      const res = await api.post('/orders', orderPayload)
      const savedOrder = res.data
      await store.clearCart()
      setPlacedOrder(savedOrder)
      setCheckoutOpen(false)
      setAppliedCoupon('')
      setCouponInput('')
      store.notify('Order ' + savedOrder.id + ' placed.')
    } catch {
      setFormError('Could not place order.')
    } finally {
      setPlacingOrder(false)
    }
  }

  // Ask user to log in if not signed in
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-slate-900">
            Sign in to view your cart
          </h1>
          <p className="mt-2 text-sm text-slate-600">Log in to see items in your cart.</p>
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

  // Show receipt after placing an order
  if (placedOrder) {
    const shippingName =
      placedOrder.shippingAddress && placedOrder.shippingAddress.fullName
        ? placedOrder.shippingAddress.fullName
        : placedOrder.customerName

    return (
      <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
        <Navbar />
        <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-16 sm:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-8">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="h-7 w-7 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide">Order Confirmed</p>
                <h1 className="font-display text-2xl font-bold text-slate-900">
                  Thank you, {shippingName}
                </h1>
              </div>
            </div>

            <p className="mt-4 text-sm text-slate-600">
              Order <span className="font-mono font-semibold text-slate-900">{placedOrder.id}</span> placed. Payment: {placedOrder.paymentMethod}.
            </p>

            <div className="mt-6 divide-y divide-slate-100 border-y border-slate-200">
              {placedOrder.items.map(function (item) {
                return (
                  <div key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        Qty {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold text-slate-900">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                )
              })}
            </div>

            <div className="mt-4 space-y-2 text-sm">
              {placedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({placedOrder.coupon})</span>
                  <span>−{formatPrice(placedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-slate-900">
                <span>Total Paid / Due</span>
                <span>{formatPrice(placedOrder.total)}</span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/orders"
                className="inline-flex h-11 items-center rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                View My Orders
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 items-center rounded-lg border border-slate-300 px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8">
        <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
              Shopping Cart
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {cartCount} {cartCount === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>
          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={store.clearCart}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600"
            >
              Clear cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
              Your cart is empty
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">Add some products to get started.</p>
            <Link
              to="/"
              className="mt-6 inline-flex h-11 items-center rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <section className="lg:col-span-8">
              {!checkoutOpen ? (
                <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
                  {cartItems.map(function (item) {
                    const title = getProductTitle(item)
                    const qty = Number(item.quantity) || 1
                    const unit = Number(item.price) || 0

                    return (
                      <article
                        key={item.id}
                        className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                      >
                        <Link
                          to={'/product/' + item.id}
                          className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-28"
                        >
                          <SafeImage
                            src={item.image}
                            alt={title}
                            category={item.category}
                            className="h-full w-full object-cover"
                          />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-slate-500">{item.category}</p>
                          <Link
                            to={'/product/' + item.id}
                            className="mt-0.5 block truncate text-base font-semibold text-slate-900 hover:text-blue-700"
                          >
                            {title}
                          </Link>
                          <p className="mt-1 text-sm text-slate-500">{formatPrice(unit)} each</p>
                        </div>

                        <div className="flex items-center justify-between gap-5 sm:justify-end">
                          <div className="inline-flex items-center rounded-lg border border-slate-200">
                            <button
                              type="button"
                              onClick={function () {
                                store.updateCartQuantity(item.id, qty - 1)
                              }}
                              aria-label="Decrease"
                              className="flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-slate-50"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                            <button
                              type="button"
                              onClick={function () {
                                store.updateCartQuantity(item.id, qty + 1)
                              }}
                              aria-label="Increase"
                              className="flex h-9 w-9 items-center justify-center text-slate-600 hover:bg-slate-50"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="w-24 text-right text-sm font-bold text-slate-900">
                            {formatPrice(unit * qty)}
                          </p>

                          <button
                            type="button"
                            onClick={function () {
                              store.removeFromCart(item.id)
                            }}
                            aria-label="Remove"
                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              ) : (
                <form
                  id="checkout-form"
                  onSubmit={handlePlaceOrder}
                  className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
                >
                  <button
                    type="button"
                    onClick={function () {
                      setCheckoutOpen(false)
                    }}
                    className="mb-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to cart items
                  </button>

                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Delivery Details
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Enter shipping details and payment method.
                  </p>

                  {formError && (
                    <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                      {formError}
                    </div>
                  )}

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={function (e) {
                          setFullName(e.target.value)
                        }}
                        placeholder="Your full name"
                        className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={function (e) {
                          setPhone(e.target.value)
                        }}
                        placeholder="+91 98765 43210"
                        className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        Street Address
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={function (e) {
                          setAddress(e.target.value)
                        }}
                        placeholder="Flat, building, street name"
                        className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={function (e) {
                          setCity(e.target.value)
                        }}
                        placeholder="City"
                        className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                        PIN Code (6 digits)
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={pincode}
                        onChange={function (e) {
                          setPincode(e.target.value)
                        }}
                        placeholder="682016"
                        className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-6 border-t border-slate-100 pt-6">
                    <p className="text-xs font-semibold text-slate-700">Payment Method</p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {PAYMENT_METHODS.map(function (method) {
                        let btnClass = 'h-11 rounded-lg border px-4 text-sm font-semibold '
                        if (paymentMethod === method) {
                          btnClass = btnClass + 'border-blue-700 bg-blue-50 text-blue-800'
                        } else {
                          btnClass = btnClass + 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }

                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={function () {
                              setPaymentMethod(method)
                            }}
                            className={btnClass}
                          >
                            {method}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </form>
              )}

              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-4 w-4" />
                Continue shopping
              </Link>
            </section>

            <aside className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-4">
              <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>

              <form onSubmit={handleApplyCoupon} className="mt-5 flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={function (e) {
                    setCouponInput(e.target.value)
                  }}
                  placeholder="Promo code (TECH10)"
                  className="h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-xs font-medium uppercase focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 shrink-0 rounded-lg border border-slate-300 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Apply
                </button>
              </form>
              {couponError && <p className="mt-1.5 text-xs text-rose-600">{couponError}</p>}
              {appliedCoupon && (
                <p className="mt-1.5 text-xs font-medium text-emerald-700">
                  {appliedCoupon} applied — saving {formatPrice(discount)}
                </p>
              )}

              <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-600">Subtotal</dt>
                  <dd className="font-semibold text-slate-900">{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-600">Shipping</dt>
                  <dd className="font-semibold text-emerald-700">Free</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-emerald-700">Promo Discount</dt>
                    <dd className="font-semibold text-emerald-700">−{formatPrice(discount)}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-5 flex items-baseline justify-between border-t border-slate-200 pt-5">
                <span className="text-sm font-semibold text-slate-900">Total</span>
                <span className="font-display text-2xl font-extrabold text-slate-900">
                  {formatPrice(total)}
                </span>
              </div>

              {!checkoutOpen ? (
                <button
                  type="button"
                  onClick={function () {
                    setCheckoutOpen(true)
                  }}
                  className="mt-6 h-11 w-full rounded-lg bg-slate-900 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Proceed to Checkout
                </button>
              ) : (
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={placingOrder}
                  className="mt-6 h-11 w-full rounded-lg bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {placingOrder ? 'Placing Order...' : 'Place Order (' + formatPrice(total) + ')'}
                </button>
              )}

              <p className="mt-3 text-center text-xs text-slate-500">7-day returns</p>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default Cart
