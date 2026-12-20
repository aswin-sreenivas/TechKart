import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import SafeImage from '../components/SafeImage'
import ConfirmDialog from '../components/ConfirmDialog'
import { useStore } from '../context/StoreContext'
import { api, formatDate, formatPrice, STATUS_TEXT_CLASSES } from '../utils/api'

// Shows the logged-in user's order history
function Orders() {
  const navigate = useNavigate()
  const store = useStore()
  const user = store.user

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(Boolean(user))
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  // Load orders for the current user when the page opens
  useEffect(function () {
    if (!user) return

    async function loadOrders() {
      try {
        const res = await api.get('/orders')
        const allOrders = Array.isArray(res.data) ? res.data : []
        const myOrders = []

        for (let i = 0; i < allOrders.length; i++) {
          if (String(allOrders[i].userId) === String(user.id)) {
            myOrders.push(allOrders[i])
          }
        }

        // Show newest order first
        myOrders.sort(function (a, b) {
          return new Date(b.createdAt) - new Date(a.createdAt)
        })
        setOrders(myOrders)
      } catch {
        store.notify('Could not load orders.', 'error')
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  // Change a pending order status to Cancelled
  async function handleConfirmCancel() {
    if (!cancelTarget) return
    try {
      setCancelling(true)
      const res = await api.patch('/orders/' + cancelTarget.id, { status: 'Cancelled' })
      const updatedOrder = res.data

      const nextOrders = []
      for (let i = 0; i < orders.length; i++) {
        if (orders[i].id === updatedOrder.id) {
          nextOrders.push(updatedOrder)
        } else {
          nextOrders.push(orders[i])
        }
      }
      setOrders(nextOrders)
      store.notify('Order ' + updatedOrder.id + ' cancelled.', 'info')
    } catch {
      store.notify('Could not cancel order.', 'error')
    } finally {
      setCancelling(false)
      setCancelTarget(null)
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <Package className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-slate-900">
            Sign in to view your orders
          </h1>
          <p className="mt-2 text-sm text-slate-600">Log in to see your orders.</p>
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

      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            My Orders
          </h1>
          <p className="mt-1 text-sm text-slate-600">Your order history.</p>
        </div>

        {loading ? (
          <p className="mt-8 text-sm text-slate-500">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">
            <Package className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-4 font-display text-xl font-bold text-slate-900">No orders yet</h2>
            <p className="mt-1.5 text-sm text-slate-600">Orders you place will show up here.</p>
            <Link
              to="/"
              className="mt-6 inline-flex h-11 items-center rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {orders.map(function (order) {
              const items = order.items || []
              const ship = order.shippingAddress || {}
              const statusColor = STATUS_TEXT_CLASSES[order.status] || 'text-slate-700'

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50 px-6 py-4 text-xs">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                      <div>
                        <span className="text-slate-500">Order</span>
                        <p className="font-mono text-sm font-semibold text-slate-900">{order.id}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Placed</span>
                        <p className="text-sm font-medium text-slate-800">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">Payment</span>
                        <p className="text-sm font-medium text-slate-800">{order.paymentMethod}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5">
                      <span className={'text-sm font-semibold ' + statusColor}>{order.status}</span>
                      <span className="font-display text-base font-bold text-slate-900">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 px-6">
                    {items.map(function (item) {
                      const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1)
                      return (
                        <div key={order.id + '-' + item.id} className="flex items-center gap-4 py-4">
                          <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            <SafeImage
                              src={item.image}
                              alt={item.name}
                              category={item.category}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <Link
                              to={'/product/' + item.id}
                              className="truncate text-sm font-semibold text-slate-900 hover:text-blue-700"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-slate-500">
                              Qty {item.quantity} × {formatPrice(item.price)}
                            </p>
                          </div>
                          <p className="shrink-0 text-sm font-semibold text-slate-900">
                            {formatPrice(lineTotal)}
                          </p>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-3.5 text-xs text-slate-600">
                    <p>
                      Deliver to: <span className="font-medium text-slate-900">{ship.fullName}</span>{' '}
                      · {ship.address}, {ship.city} {ship.pincode}
                    </p>
                    {order.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={function () {
                          setCancelTarget(order)
                        }}
                        className="font-semibold text-rose-600 hover:text-rose-700"
                      >
                        Cancel order
                      </button>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this order?"
        description={cancelTarget ? 'Order ' + cancelTarget.id + ' will be cancelled.' : ''}
        confirmLabel="Cancel Order"
        destructive={true}
        busy={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={function () {
          setCancelTarget(null)
        }}
      />

      <Footer />
    </div>
  )
}

export default Orders
