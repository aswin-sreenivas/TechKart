import { useEffect, useState } from 'react'
import { Download, Eye, Search, X } from 'lucide-react'
import SafeImage from '../../components/SafeImage'
import { useStore } from '../../context/StoreContext'
import {
  api,
  exportToCsv,
  formatDate,
  formatPrice,
  ORDER_STATUSES,
  STATUS_TEXT_CLASSES,
} from '../../utils/api'

const STATUS_TABS = ['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']

// Admin page to view orders and update order status
function ManageOrders() {
  const store = useStore()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(function () {
    async function loadOrders() {
      try {
        const res = await api.get('/orders')
        const list = Array.isArray(res.data) ? res.data : []
        list.sort(function (a, b) {
          return new Date(b.createdAt) - new Date(a.createdAt)
        })
        setOrders(list)
      } catch {
        store.notify('Could not load orders.', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadOrders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleStatusChange(orderId, nextStatus) {
    try {
      setUpdatingId(orderId)
      const res = await api.patch('/orders/' + orderId, { status: nextStatus })
      const updated = res.data

      const nextList = []
      for (let i = 0; i < orders.length; i++) {
        if (orders[i].id === updated.id) {
          nextList.push(updated)
        } else {
          nextList.push(orders[i])
        }
      }
      setOrders(nextList)

      if (selectedOrder && selectedOrder.id === updated.id) {
        setSelectedOrder(updated)
      }
      store.notify('Order ' + orderId + ' updated to ' + nextStatus + '.')
    } catch {
      store.notify('Could not update status.', 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  const q = search.trim().toLowerCase()
  const filtered = []
  for (let i = 0; i < orders.length; i++) {
    const order = orders[i]
    const matchStatus = statusFilter === 'All' || order.status === statusFilter
    const idText = String(order.id).toLowerCase()
    const nameText = String(order.customerName || '').toLowerCase()
    const emailText = String(order.customerEmail || '').toLowerCase()
    const matchQuery =
      !q ||
      idText.indexOf(q) !== -1 ||
      nameText.indexOf(q) !== -1 ||
      emailText.indexOf(q) !== -1

    if (matchStatus && matchQuery) {
      filtered.push(order)
    }
  }

  function handleExport() {
    const rows = []
    for (let i = 0; i < filtered.length; i++) {
      const o = filtered[i]
      rows.push([
        o.id,
        formatDate(o.createdAt),
        o.customerName,
        o.customerEmail,
        o.paymentMethod,
        o.status,
        Number(o.total) || 0,
      ])
    }
    exportToCsv(
      'techkart-orders.csv',
      ['Order ID', 'Date', 'Customer', 'Email', 'Payment', 'Status', 'Total (INR)'],
      rows
    )
    store.notify('Exported CSV.', 'info')
  }

  let revenueShown = 0
  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i].status !== 'Cancelled') {
      revenueShown = revenueShown + (Number(filtered[i].total) || 0)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Orders
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {filtered.length} orders · {formatPrice(revenueShown)} total
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={function (e) {
              setSearch(e.target.value)
            }}
            placeholder="Search order ID or customer..."
            className="h-10 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {STATUS_TABS.map(function (tab) {
            let tabClass = 'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold '
            if (statusFilter === tab) {
              tabClass = tabClass + 'bg-white text-slate-900 shadow-sm'
            } else {
              tabClass = tabClass + 'text-slate-600 hover:text-slate-900'
            }
            return (
              <button
                key={tab}
                type="button"
                onClick={function () {
                  setStatusFilter(tab)
                }}
                className={tabClass}
              >
                {tab}
              </button>
            )
          })}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Order ID</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5 text-right">Items</th>
                  <th className="px-4 py-3.5 text-right">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(function (order) {
                  const items = order.items || []
                  let itemCount = 0
                  for (let i = 0; i < items.length; i++) {
                    itemCount = itemCount + (Number(items[i].quantity) || 1)
                  }
                  const statusColor = STATUS_TEXT_CLASSES[order.status] || 'text-slate-700'

                  return (
                    <tr key={order.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-900">
                        {order.id}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{order.customerName}</p>
                        <p className="text-xs text-slate-500">{order.customerEmail}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{order.paymentMethod}</td>
                      <td className="px-4 py-3 text-right text-slate-700">{itemCount}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={function (e) {
                            handleStatusChange(order.id, e.target.value)
                          }}
                          className={'h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold ' + statusColor}
                        >
                          {ORDER_STATUSES.map(function (status) {
                            return (
                              <option key={status} value={status} className="text-slate-900">
                                {status}
                              </option>
                            )
                          })}
                        </select>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={function () {
                            setSelectedOrder(order)
                          }}
                          aria-label="Details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          role="dialog"
          onClick={function () {
            setSelectedOrder(null)
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={function (e) {
              e.stopPropagation()
            }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-slate-500">
                  {selectedOrder.id} · {formatDate(selectedOrder.createdAt)}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                  Order Details
                </h2>
              </div>
              <button
                type="button"
                onClick={function () {
                  setSelectedOrder(null)
                }}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-500">Customer</p>
                <p className="mt-1 font-medium text-slate-900">
                  {selectedOrder.shippingAddress && selectedOrder.shippingAddress.fullName
                    ? selectedOrder.shippingAddress.fullName
                    : selectedOrder.customerName}
                </p>
                <p className="text-xs text-slate-600">{selectedOrder.customerEmail}</p>
                <p className="text-xs text-slate-600">
                  {selectedOrder.shippingAddress && selectedOrder.shippingAddress.phone
                    ? selectedOrder.shippingAddress.phone
                    : '-'}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Shipping Address</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {selectedOrder.shippingAddress ? selectedOrder.shippingAddress.address : ''}
                  <br />
                  {selectedOrder.shippingAddress ? selectedOrder.shippingAddress.city : ''} —{' '}
                  {selectedOrder.shippingAddress ? selectedOrder.shippingAddress.pincode : ''}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold text-slate-500">Items</p>
              <div className="mt-3 divide-y divide-slate-100">
                {(selectedOrder.items || []).map(function (item) {
                  const lineTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1)
                  return (
                    <div
                      key={selectedOrder.id + '-' + item.id}
                      className="flex items-center gap-3 py-3"
                    >
                      <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          category={item.category}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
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
            </div>

            <div className="mt-4 space-y-1.5 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatPrice(selectedOrder.subtotal)}</span>
              </div>
              {selectedOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({selectedOrder.coupon})</span>
                  <span>−{formatPrice(selectedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 text-base font-bold text-slate-900">
                <span>Total ({selectedOrder.paymentMethod})</span>
                <span>{formatPrice(selectedOrder.total)}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <label className="text-xs font-semibold text-slate-600">Order Status</label>
              <select
                value={selectedOrder.status}
                onChange={function (e) {
                  handleStatusChange(selectedOrder.id, e.target.value)
                }}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {ORDER_STATUSES.map(function (status) {
                  return (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  )
                })}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManageOrders
