import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RefreshCw } from 'lucide-react'
import {
  api,
  formatDate,
  formatPrice,
  getProductStock,
  getProductTitle,
  ORDER_STATUSES,
  STATUS_BAR_CLASSES,
  STATUS_TEXT_CLASSES,
} from '../../utils/api'
import { useStore } from '../../context/StoreContext'

const CATEGORIES = ['Mobiles', 'Laptops', 'Audio', 'Watches', 'Accessories']

function Dashboard() {
  const store = useStore()
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Reload products, users, and orders when clicking Refresh
  async function loadData(isManual) {
    try {
      if (isManual) {
        setRefreshing(true)
      }
      const pRes = await api.get('/products')
      const uRes = await api.get('/users')
      const oRes = await api.get('/orders')

      if (Array.isArray(pRes.data)) {
        setProducts(pRes.data)
      } else {
        setProducts([])
      }

      if (Array.isArray(uRes.data)) {
        setUsers(uRes.data)
      } else {
        setUsers([])
      }

      if (Array.isArray(oRes.data)) {
        setOrders(oRes.data)
      } else {
        setOrders([])
      }

      if (isManual) {
        store.notify('Data refreshed.', 'info')
      }
    } catch {
      store.notify('Could not load dashboard data.', 'error')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Load dashboard data once when the page opens
  useEffect(function () {
    async function firstLoad() {
      try {
        const pRes = await api.get('/products')
        const uRes = await api.get('/users')
        const oRes = await api.get('/orders')

        if (Array.isArray(pRes.data)) {
          setProducts(pRes.data)
        } else {
          setProducts([])
        }

        if (Array.isArray(uRes.data)) {
          setUsers(uRes.data)
        } else {
          setUsers([])
        }

        if (Array.isArray(oRes.data)) {
          setOrders(oRes.data)
        } else {
          setOrders([])
        }
      } catch {
        store.notify('Could not load dashboard data.', 'error')
      } finally {
        setLoading(false)
      }
    }
    firstLoad()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Calculate total revenue and pending orders using a for loop
  let revenue = 0
  let pendingOrders = 0
  for (let i = 0; i < orders.length; i++) {
    if (orders[i].status !== 'Cancelled') {
      const orderTotal = Number(orders[i].total) || 0
      revenue = revenue + orderTotal
    }
    if (orders[i].status === 'Pending') {
      pendingOrders = pendingOrders + 1
    }
  }

  // Count blocked users
  let blockedUsers = 0
  for (let i = 0; i < users.length; i++) {
    if (users[i].isblocked) {
      blockedUsers = blockedUsers + 1
    }
  }

  // Count products with low stock (5 or less)
  let lowStockCount = 0
  for (let i = 0; i < products.length; i++) {
    if (getProductStock(products[i]) <= 5) {
      lowStockCount = lowStockCount + 1
    }
  }

  // Count products in each category
  let maxCatCount = 1
  const categoryRaw = []
  for (let i = 0; i < CATEGORIES.length; i++) {
    let count = 0
    for (let j = 0; j < products.length; j++) {
      if (products[j].category === CATEGORIES[i]) {
        count = count + 1
      }
    }
    if (count > maxCatCount) {
      maxCatCount = count
    }
    categoryRaw.push({ name: CATEGORIES[i], count: count })
  }

  const categoryCounts = categoryRaw.map(function (c) {
    const pct = Math.round((c.count / maxCatCount) * 100)
    return { name: c.name, count: c.count, pct: pct }
  })

  // Count orders in each status
  let totalOrderDenom = 1
  if (orders.length > 0) {
    totalOrderDenom = orders.length
  }

  const statusCounts = ORDER_STATUSES.map(function (status) {
    let count = 0
    for (let i = 0; i < orders.length; i++) {
      if (orders[i].status === status) {
        count = count + 1
      }
    }
    const pct = Math.round((count / totalOrderDenom) * 100)
    return { status: status, count: count, pct: pct }
  })

  // Pick the 6 newest orders
  const sortedOrders = orders.slice().sort(function (a, b) {
    return new Date(b.createdAt) - new Date(a.createdAt)
  })
  const recentOrders = sortedOrders.slice(0, 6)

  // Pick the 5 latest products
  const recentProducts = products.slice().reverse().slice(0, 5)

  let refreshIconClass = 'h-3.5 w-3.5'
  if (refreshing) {
    refreshIconClass = 'h-3.5 w-3.5 animate-spin'
  }

  let revenueText = '—'
  if (!loading) {
    revenueText = formatPrice(revenue)
  }

  let ordersText = '—'
  if (!loading) {
    ordersText = orders.length
  }

  let productsText = '—'
  if (!loading) {
    productsText = products.length
  }

  let usersText = '—'
  if (!loading) {
    usersText = users.length
  }

  function handleRefreshClick() {
    loadData(true)
  }

  let ordersTableContent
  if (loading) {
    ordersTableContent = (
      <div className="p-8 text-center text-sm text-slate-500">Loading orders...</div>
    )
  } else if (recentOrders.length === 0) {
    ordersTableContent = (
      <div className="p-10 text-center text-sm text-slate-500">
        No orders have been placed yet.
      </div>
    )
  } else {
    ordersTableContent = (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
            <tr>
              <th className="px-6 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-6 py-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {recentOrders.map(function (order) {
              const statusClass = STATUS_TEXT_CLASSES[order.status] || 'text-slate-700'
              return (
                <tr key={order.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-6 py-3 font-mono text-xs font-semibold text-slate-900">
                    {order.id}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{order.customerName}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 tabular-nums">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={'text-xs font-semibold ' + statusClass}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right font-semibold text-slate-900 tabular-nums">
                    {formatPrice(order.total)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of sales, orders, products, and users.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshClick}
            disabled={refreshing}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={refreshIconClass} />
            Refresh
          </button>
          <Link
            to="/admin/products"
            className="inline-flex h-10 items-center rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Manage Products
          </Link>
        </div>
      </div>

      {/* Summary Numbers */}
      <section className="grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500">Total Revenue</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {revenueText}
          </p>
          <p className="mt-1 text-xs text-slate-500">Excludes cancelled orders</p>
        </div>

        <Link
          to="/admin/orders"
          className="block border-t border-slate-200 p-6 transition-colors hover:bg-slate-50 sm:border-t-0 sm:border-l lg:border-l-0"
        >
          <p className="text-xs font-medium text-slate-500">Orders</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {ordersText}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {pendingOrders} pending
          </p>
        </Link>

        <Link
          to="/admin/products"
          className="block border-t border-slate-200 p-6 transition-colors hover:bg-slate-50 lg:border-t-0"
        >
          <p className="text-xs font-medium text-slate-500">Products</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {productsText}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {lowStockCount} low stock
          </p>
        </Link>

        <Link
          to="/admin/users"
          className="block border-t border-slate-200 p-6 transition-colors hover:bg-slate-50 sm:border-l lg:border-t-0 lg:border-l-0"
        >
          <p className="text-xs font-medium text-slate-500">Registered Users</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {usersText}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {blockedUsers} blocked
          </p>
        </Link>
      </section>

      {/* Distribution Visuals */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Products by Category
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {products.length} total
            </span>
          </div>
          <div className="mt-5 space-y-4">
            {categoryCounts.map(function (item) {
              return (
                <div key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{item.name}</span>
                    <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-slate-900 transition-all duration-300"
                      style={{ width: item.pct + '%' }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900">
              Orders by Status
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {orders.length} total
            </span>
          </div>
          <div className="mt-5 space-y-4">
            {statusCounts.map(function (item) {
              const barClass = STATUS_BAR_CLASSES[item.status] || 'bg-slate-400'
              const textClass = STATUS_TEXT_CLASSES[item.status] || 'text-slate-700'
              return (
                <div key={item.status}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className={'font-medium ' + textClass}>
                      {item.status}
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={'h-full rounded-full transition-all duration-300 ' + barClass}
                      style={{ width: item.pct + '%' }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Tables Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Recent Orders
            </h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {ordersTableContent}
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Recent Products
            </h2>
            <Link
              to="/admin/products"
              className="text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              Manage
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentProducts.map(function (product) {
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {getProductTitle(product)}
                    </p>
                    <p className="text-xs text-slate-500">{product.category}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-slate-900 tabular-nums">
                    {formatPrice(product.price)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Dashboard