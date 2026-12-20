import { useEffect, useState } from 'react'
import { Search, Shield, ShieldOff, Trash2 } from 'lucide-react'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useStore } from '../../context/StoreContext'
import { api, normalizeUser } from '../../utils/api'

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'users', label: 'Customers' },
  { id: 'admins', label: 'Admins' },
  { id: 'blocked', label: 'Blocked' },
]

// Admin page to view users, change roles, block/unblock, or delete accounts
function ManageUsers() {
  const store = useStore()
  const activeAdmin = store.user

  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(function () {
    async function loadUsers() {
      try {
        const uRes = await api.get('/users')
        const oRes = await api.get('/orders')
        const rawUsers = Array.isArray(uRes.data) ? uRes.data : []
        const cleanUsers = rawUsers.map(normalizeUser)
        setUsers(cleanUsers)
        setOrders(Array.isArray(oRes.data) ? oRes.data : [])
      } catch {
        store.notify('Could not load users.', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Count how many orders each user has placed
  const orderCountByUser = {}
  for (let i = 0; i < orders.length; i++) {
    const uid = String(orders[i].userId)
    orderCountByUser[uid] = (orderCountByUser[uid] || 0) + 1
  }

  const q = search.trim().toLowerCase()
  const filtered = []
  for (let i = 0; i < users.length; i++) {
    const u = users[i]
    const nameText = String(u.name || '').toLowerCase()
    const emailText = String(u.email || '').toLowerCase()
    const idText = String(u.id).toLowerCase()
    const matchQuery =
      !q ||
      nameText.indexOf(q) !== -1 ||
      emailText.indexOf(q) !== -1 ||
      idText.indexOf(q) !== -1

    if (!matchQuery) continue
    if (filter === 'admins' && u.Role !== 'admin') continue
    if (filter === 'users' && u.Role === 'admin') continue
    if (filter === 'blocked' && !u.isblocked) continue
    filtered.push(u)
  }

  async function handleToggleBlock(target) {
    if (activeAdmin && String(target.id) === String(activeAdmin.id)) {
      store.notify('You cannot block yourself.', 'error')
      return
    }
    try {
      setBusyId(target.id)
      const nextBlocked = !target.isblocked
      const res = await api.patch('/users/' + target.id, { isblocked: nextBlocked })
      const updated = normalizeUser(res.data)

      const nextList = []
      for (let i = 0; i < users.length; i++) {
        if (users[i].id === updated.id) {
          nextList.push(updated)
        } else {
          nextList.push(users[i])
        }
      }
      setUsers(nextList)
      if (nextBlocked) {
        store.notify('Blocked ' + target.name + '.', 'info')
      } else {
        store.notify('Unblocked ' + target.name + '.', 'info')
      }
    } catch {
      store.notify('Could not update account status.', 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleRoleChange(target, nextRole) {
    if (activeAdmin && String(target.id) === String(activeAdmin.id) && nextRole !== 'admin') {
      store.notify('You cannot remove your own admin role.', 'error')
      return
    }
    try {
      setBusyId(target.id)
      const res = await api.patch('/users/' + target.id, { Role: nextRole })
      const updated = normalizeUser(res.data)

      const nextList = []
      for (let i = 0; i < users.length; i++) {
        if (users[i].id === updated.id) {
          nextList.push(updated)
        } else {
          nextList.push(users[i])
        }
      }
      setUsers(nextList)
      store.notify('Updated ' + target.name + ' role to ' + nextRole + '.')
    } catch {
      store.notify('Could not update user role.', 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await api.delete('/users/' + deleteTarget.id)

      const remaining = []
      for (let i = 0; i < users.length; i++) {
        if (users[i].id !== deleteTarget.id) {
          remaining.push(users[i])
        }
      }
      setUsers(remaining)
      store.notify('Deleted account ' + deleteTarget.name + '.', 'info')
    } catch {
      store.notify('Could not delete user account.', 'error')
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  let adminCount = 0
  let blockedCount = 0
  for (let i = 0; i < users.length; i++) {
    if (users[i].Role === 'admin') adminCount = adminCount + 1
    if (users[i].isblocked) blockedCount = blockedCount + 1
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">Users</h1>
        <p className="mt-1 text-sm text-slate-600">
          {users.length} accounts · {adminCount} admins · {blockedCount} blocked
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={function (e) {
              setSearch(e.target.value)
            }}
            placeholder="Search by name or email..."
            className="h-10 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
          {FILTER_TABS.map(function (tab) {
            let tabClass = 'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold '
            if (filter === tab.id) {
              tabClass = tabClass + 'bg-white text-slate-900 shadow-sm'
            } else {
              tabClass = tabClass + 'text-slate-600 hover:text-slate-900'
            }
            return (
              <button
                key={tab.id}
                type="button"
                onClick={function () {
                  setFilter(tab.id)
                }}
                className={tabClass}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading users...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No accounts found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Orders</th>
                  <th className="px-4 py-3.5 text-right">Cart</th>
                  <th className="px-4 py-3.5 text-right">Wishlist</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(function (account) {
                  const isSelf = Boolean(activeAdmin && String(account.id) === String(activeAdmin.id))
                  const userOrders = orderCountByUser[String(account.id)] || 0
                  const cartLen = account.cart ? account.cart.length : 0
                  const wishLen = account.wishlist ? account.wishlist.length : 0

                  return (
                    <tr key={account.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
                            {(account.name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {account.name}
                              {isSelf ? ' (You)' : ''}
                            </p>
                            <p className="truncate text-xs text-slate-500">{account.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={account.Role}
                          disabled={busyId === account.id || isSelf}
                          onChange={function (e) {
                            handleRoleChange(account, e.target.value)
                          }}
                          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 disabled:opacity-50"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            account.isblocked
                              ? 'text-xs font-semibold text-rose-600'
                              : 'text-xs font-semibold text-emerald-700'
                          }
                        >
                          {account.isblocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700">{userOrders}</td>
                      <td className="px-4 py-3 text-right text-slate-700">{cartLen}</td>
                      <td className="px-4 py-3 text-right text-slate-700">{wishLen}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busyId === account.id || isSelf}
                            onClick={function () {
                              handleToggleBlock(account)
                            }}
                            title={account.isblocked ? 'Unblock user' : 'Block user'}
                            aria-label="Block or unblock"
                            className="rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-35"
                          >
                            {account.isblocked ? (
                              <Shield className="h-4 w-4" />
                            ) : (
                              <ShieldOff className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === account.id || isSelf}
                            onClick={function () {
                              setDeleteTarget(account)
                            }}
                            title="Delete user"
                            aria-label="Delete user"
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-35"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete user account?"
        description={deleteTarget ? 'Delete "' + deleteTarget.name + '"?' : ''}
        confirmLabel="Delete Account"
        destructive={true}
        busy={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={function () {
          setDeleteTarget(null)
        }}
      />
    </div>
  )
}

export default ManageUsers
