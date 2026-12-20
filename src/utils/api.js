import axios from 'axios'
import seedData from '../../db.json'

const API_URL = import.meta.env.VITE_API_URL || ''
const DB_KEY = 'techkart_db_v1'

const remote = API_URL ? axios.create({ baseURL: API_URL }) : null

function copy(data) {
  return JSON.parse(JSON.stringify(data))
}

function loadDb() {
  try {
    const saved = localStorage.getItem(DB_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.products)) {
        return {
          users: parsed.users,
          products: parsed.products,
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        }
      }
    }
  } catch {
    // use db.json data if localStorage is empty or broken
  }

  const fresh = {
    users: copy(seedData.users || []),
    products: copy(seedData.products || []),
    orders: copy(seedData.orders || []),
  }
  saveDb(fresh)
  return fresh
}

function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    // ignore storage errors
  }
}

function hidePassword(user) {
  if (!user) return user
  const copyUser = { ...user }
  delete copyUser.password
  return copyUser
}

function cleanUsers(name, data) {
  if (name !== 'users') return data
  if (Array.isArray(data)) {
    const list = []
    for (let i = 0; i < data.length; i++) {
      list.push(hidePassword(data[i]))
    }
    return list
  }
  return hidePassword(data)
}

function makeError(status, message) {
  const err = new Error(message)
  err.response = { status: status, data: { error: message } }
  return err
}

function splitUrl(url) {
  const parts = String(url || '').split('?')[0].split('/').filter(Boolean)
  return {
    name: parts[0] || '',
    id: parts.length > 1 ? parts[1] : null,
  }
}

function makeId() {
  return String(Date.now()) + String(Math.floor(Math.random() * 1000))
}

function checkNewUser(body, users) {
  const name = String(body.name || '').trim()
  const email = String(body.email || '').trim().toLowerCase()
  const password = String(body.password || '')

  if (!name || !email || password.length < 6) {
    throw makeError(400, 'Enter name, email, and a password (6+ chars).')
  }

  for (let i = 0; i < users.length; i++) {
    const uEmail = String(users[i].email || '').trim().toLowerCase()
    if (uEmail === email) {
      throw makeError(409, 'Email already registered.')
    }
  }

  return { name: name, email: email, password: password }
}

export const api = {
  async get(url) {
    const info = splitUrl(url)
    if (remote) {
      const res = await remote.get(url)
      return { data: cleanUsers(info.name, res.data) }
    }

    const db = loadDb()
    const list = db[info.name]
    if (!Array.isArray(list)) {
      throw makeError(404, 'Not found.')
    }

    if (info.id === null) {
      return { data: copy(cleanUsers(info.name, list)) }
    }

    for (let i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(info.id)) {
        return { data: copy(cleanUsers(info.name, list[i])) }
      }
    }
    throw makeError(404, 'Item not found.')
  },

  async post(url, body) {
    const data = body || {}

    if (url === '/auth/login') {
      const email = String(data.email || '').trim().toLowerCase()
      const password = String(data.password || '')
      if (!email || !password) {
        throw makeError(400, 'Enter email and password.')
      }

      let users
      if (remote) {
        const res = await remote.get('/users')
        users = res.data || []
      } else {
        users = loadDb().users
      }

      let found = null
      for (let i = 0; i < users.length; i++) {
        const uEmail = String(users[i].email || '').trim().toLowerCase()
        if (uEmail === email && users[i].password === password) {
          found = users[i]
          break
        }
      }

      if (!found) throw makeError(401, 'Wrong email or password.')
      if (found.isblocked) throw makeError(403, 'Account is blocked.')
      return { data: copy(hidePassword(found)) }
    }

    const info = splitUrl(url)
    if (remote) {
      if (info.name === 'users') {
        const existing = await remote.get('/users')
        checkNewUser(data, existing.data || [])
      }
      const res = await remote.post(url, data)
      return { data: cleanUsers(info.name, res.data) }
    }

    const db = loadDb()
    const list = db[info.name]
    if (!Array.isArray(list)) {
      throw makeError(404, 'Not found.')
    }

    let record = { ...data, id: data.id !== undefined && data.id !== null ? String(data.id) : makeId() }
    if (info.name === 'users') {
      const valid = checkNewUser(data, list)
      record = {
        ...record,
        name: valid.name,
        email: valid.email,
        password: valid.password,
        Role: data.Role === 'admin' ? 'admin' : 'user',
        isblocked: Boolean(data.isblocked),
        cart: Array.isArray(data.cart) ? data.cart : [],
        Cart: Array.isArray(data.Cart) ? data.Cart : [],
        wishlist: Array.isArray(data.wishlist) ? data.wishlist : [],
      }
    }

    list.push(record)
    saveDb(db)
    return { data: copy(cleanUsers(info.name, record)) }
  },

  async put(url, body) {
    const data = body || {}
    const info = splitUrl(url)
    if (remote) {
      const res = await remote.put(url, data)
      return { data: cleanUsers(info.name, res.data) }
    }

    const db = loadDb()
    const list = db[info.name]
    if (!Array.isArray(list)) throw makeError(404, 'Not found.')

    for (let i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(info.id)) {
        const updated = { ...data, id: list[i].id }
        if (info.name === 'users' && data.password === undefined) {
          updated.password = list[i].password
        }
        list[i] = updated
        saveDb(db)
        return { data: copy(cleanUsers(info.name, updated)) }
      }
    }
    throw makeError(404, 'Item not found.')
  },

  async patch(url, body) {
    const data = body || {}
    const info = splitUrl(url)
    if (remote) {
      const res = await remote.patch(url, data)
      return { data: cleanUsers(info.name, res.data) }
    }

    const db = loadDb()
    const list = db[info.name]
    if (!Array.isArray(list)) throw makeError(404, 'Not found.')

    for (let i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(info.id)) {
        const updated = { ...list[i], ...data, id: list[i].id }
        if (info.name === 'users' && data.password === undefined) {
          updated.password = list[i].password
        }
        list[i] = updated
        saveDb(db)
        return { data: copy(cleanUsers(info.name, updated)) }
      }
    }
    throw makeError(404, 'Item not found.')
  },

  async delete(url) {
    const info = splitUrl(url)
    if (remote) {
      const res = await remote.delete(url)
      return { data: cleanUsers(info.name, res.data) }
    }

    const db = loadDb()
    const list = db[info.name]
    if (!Array.isArray(list)) throw makeError(404, 'Not found.')

    for (let i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(info.id)) {
        const removed = list[i]
        list.splice(i, 1)
        saveDb(db)
        return { data: copy(cleanUsers(info.name, removed)) }
      }
    }
    throw makeError(404, 'Item not found.')
  },
}

export function getProductTitle(product) {
  if (!product) return 'Product'
  return String(product.name || product.title || 'Product')
}

export function getProductStock(product) {
  if (product && typeof product.stock === 'number') {
    return product.stock < 0 ? 0 : product.stock
  }
  return 12
}

export function getProductBrand(product) {
  if (product && product.brand) return String(product.brand)
  const title = getProductTitle(product)
  return title.split(' ')[0] || 'TechKart'
}

export function normalizeUser(user) {
  if (!user) return null
  let cart = []
  if (Array.isArray(user.cart)) {
    cart = user.cart
  } else if (Array.isArray(user.Cart)) {
    cart = user.Cart
  }
  return {
    ...user,
    cart: cart,
    wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
    Role: user.Role || 'user',
    isblocked: Boolean(user.isblocked),
  }
}

export function formatPrice(value) {
  const num = Number(value) || 0
  return '₹' + num.toLocaleString('en-IN')
}

export function formatDate(dateText) {
  if (!dateText) return '-'
  const d = new Date(dateText)
  if (isNaN(d.getTime())) return '-'
  return d.toDateString()
}

export function exportToCsv(filename, headers, rows) {
  function fixCell(val) {
    let text = ''
    if (val !== null && val !== undefined) text = String(val)
    text = text.replace(/"/g, '""')
    return '"' + text + '"'
  }

  const lines = []
  lines.push(headers.map(fixCell).join(','))
  for (let i = 0; i < rows.length; i++) {
    lines.push(rows[i].map(fixCell).join(','))
  }

  const csvData = lines.join('\n')
  const a = document.createElement('a')
  a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvData)
  a.download = filename
  a.click()
}

export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']

export const STATUS_TEXT_CLASSES = {
  Pending: 'text-amber-700',
  Confirmed: 'text-blue-700',
  Shipped: 'text-indigo-700',
  Delivered: 'text-emerald-700',
  Cancelled: 'text-rose-700',
}

export const STATUS_BAR_CLASSES = {
  Pending: 'bg-amber-500',
  Confirmed: 'bg-blue-600',
  Shipped: 'bg-indigo-600',
  Delivered: 'bg-emerald-600',
  Cancelled: 'bg-rose-500',
}
