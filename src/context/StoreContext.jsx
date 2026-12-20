import { createContext, useContext, useEffect, useState } from 'react'
import { api, getProductTitle, normalizeUser } from '../utils/api'

const StoreContext = createContext(null)

function getSavedUser() {
  try {
    const raw = localStorage.getItem('user')
    if (raw) {
      return normalizeUser(JSON.parse(raw))
    }
    return null
  } catch {
    return null
  }
}

function makeCartItem(product, quantity) {
  return {
    id: product.id,
    name: getProductTitle(product),
    category: product.category || 'Accessories',
    brand: product.brand || '',
    price: Number(product.price) || 0,
    image: product.image || '',
    quantity: quantity,
  }
}

function addItemToList(cart, product, qty) {
  const next = cart.slice()
  let foundIndex = -1
  for (let i = 0; i < next.length; i++) {
    if (String(next[i].id) === String(product.id)) {
      foundIndex = i
      break
    }
  }
  if (foundIndex >= 0) {
    const oldQty = Number(next[foundIndex].quantity) || 1
    next[foundIndex] = makeCartItem(product, oldQty + qty)
  } else {
    next.push(makeCartItem(product, qty))
  }
  return next
}

export function StoreProvider({ children }) {
  const [user, setUser] = useState(getSavedUser())
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')
  const [toasts, setToasts] = useState([])

  function notify(message, type) {
    const msgType = type || 'success'
    const id = Date.now() + Math.random()
    setToasts(function (prev) {
      return prev.concat([{ id: id, message: message, type: msgType }])
    })
    setTimeout(function () {
      setToasts(function (prev) {
        return prev.filter(function (item) {
          return item.id !== id
        })
      })
    }, 3000)
  }

  function dismissToast(id) {
    setToasts(function (prev) {
      return prev.filter(function (item) {
        return item.id !== id
      })
    })
  }

  function saveUserSession(nextUser) {
    const clean = normalizeUser(nextUser)
    setUser(clean)
    if (clean) {
      localStorage.setItem('user', JSON.stringify(clean))
    } else {
      localStorage.removeItem('user')
    }
  }

  async function refreshProducts() {
    try {
      setProductsError('')
      const res = await api.get('/products')
      setProducts(Array.isArray(res.data) ? res.data : [])
    } catch {
      setProductsError('Could not load products.')
    } finally {
      setProductsLoading(false)
    }
  }

  useEffect(function () {
    async function loadProducts() {
      try {
        setProductsError('')
        const res = await api.get('/products')
        setProducts(Array.isArray(res.data) ? res.data : [])
      } catch {
        setProductsError('Could not load products.')
      } finally {
        setProductsLoading(false)
      }
    }

    loadProducts()
  }, [])

  useEffect(function () {
    const saved = getSavedUser()
    if (!saved || !saved.id) return

    async function checkUser() {
      try {
        const res = await api.get('/users/' + saved.id)
        const clean = normalizeUser(res.data)
        if (clean.isblocked) {
          setUser(null)
          localStorage.removeItem('user')
          notify('Account is blocked.', 'error')
        } else {
          setUser(clean)
          localStorage.setItem('user', JSON.stringify(clean))
        }
      } catch {
        // ignore if user lookup fails
      }
    }

    checkUser()
  }, [])

  function logout() {
    saveUserSession(null)
    notify('Logged out.', 'info')
  }

  async function updateUserData(changes) {
    if (!user) return null
    const res = await api.patch('/users/' + user.id, changes)
    const clean = normalizeUser(res.data)
    saveUserSession(clean)
    return clean
  }

  async function addToCart(product, qty) {
    const amount = qty || 1
    if (!user) {
      notify('Please log in first.', 'info')
      return { ok: false, requiresAuth: true }
    }
    try {
      const nextCart = addItemToList(user.cart || [], product, amount)
      await updateUserData({ cart: nextCart, Cart: nextCart })
      notify('Added ' + getProductTitle(product) + ' to cart.')
      return { ok: true }
    } catch {
      notify('Could not update cart.', 'error')
      return { ok: false }
    }
  }

  async function updateCartQuantity(productId, nextQty) {
    if (!user) return
    try {
      const current = user.cart || []
      const nextCart = []
      for (let i = 0; i < current.length; i++) {
        const item = current[i]
        if (String(item.id) === String(productId)) {
          if (nextQty > 0) {
            nextCart.push({ ...item, quantity: nextQty })
          }
        } else {
          nextCart.push(item)
        }
      }
      await updateUserData({ cart: nextCart, Cart: nextCart })
    } catch {
      notify('Could not update quantity.', 'error')
    }
  }

  async function removeFromCart(productId) {
    if (!user) return
    try {
      const nextCart = (user.cart || []).filter(function (item) {
        return String(item.id) !== String(productId)
      })
      await updateUserData({ cart: nextCart, Cart: nextCart })
      notify('Removed from cart.', 'info')
    } catch {
      notify('Could not remove item.', 'error')
    }
  }

  async function clearCart() {
    if (!user) return
    await updateUserData({ cart: [], Cart: [] })
  }

  async function toggleWishlist(product) {
    if (!user) {
      notify('Please log in first.', 'info')
      return { ok: false, requiresAuth: true }
    }
    try {
      const list = user.wishlist || []
      let exists = false
      for (let i = 0; i < list.length; i++) {
        if (String(list[i].id) === String(product.id)) {
          exists = true
          break
        }
      }

      let nextList = []
      if (exists) {
        nextList = list.filter(function (item) {
          return String(item.id) !== String(product.id)
        })
      } else {
        const wishItem = makeCartItem(product, 1)
        wishItem.description = product.description || ''
        nextList = list.concat([wishItem])
      }

      await updateUserData({ wishlist: nextList })
      if (exists) {
        notify('Removed from wishlist.', 'info')
      } else {
        notify('Saved to wishlist.', 'success')
      }
      return { ok: true, wished: !exists }
    } catch {
      notify('Could not update wishlist.', 'error')
      return { ok: false }
    }
  }

  async function moveWishlistToCart(item) {
    if (!user) return
    try {
      const nextCart = addItemToList(user.cart || [], item, 1)
      const nextWishlist = (user.wishlist || []).filter(function (w) {
        return String(w.id) !== String(item.id)
      })
      await updateUserData({ cart: nextCart, Cart: nextCart, wishlist: nextWishlist })
      notify('Moved to cart.')
    } catch {
      notify('Could not move item.', 'error')
    }
  }

  async function moveAllWishlistToCart() {
    if (!user || !user.wishlist || user.wishlist.length === 0) return
    try {
      let nextCart = user.cart || []
      for (let i = 0; i < user.wishlist.length; i++) {
        nextCart = addItemToList(nextCart, user.wishlist[i], 1)
      }
      await updateUserData({ cart: nextCart, Cart: nextCart, wishlist: [] })
      notify('Moved all items to cart.')
    } catch {
      notify('Could not move items.', 'error')
    }
  }

  const cartItems = user && user.cart ? user.cart : []
  const wishlistItems = user && user.wishlist ? user.wishlist : []

  let cartCount = 0
  for (let i = 0; i < cartItems.length; i++) {
    cartCount = cartCount + (Number(cartItems[i].quantity) || 1)
  }

  const wishlistCount = wishlistItems.length

  function isInWishlist(productId) {
    for (let i = 0; i < wishlistItems.length; i++) {
      if (String(wishlistItems[i].id) === String(productId)) {
        return true
      }
    }
    return false
  }

  const value = {
    user: user,
    isAdmin: Boolean(user && user.Role === 'admin'),
    saveUserSession: saveUserSession,
    logout: logout,
    products: products,
    productsLoading: productsLoading,
    productsError: productsError,
    refreshProducts: refreshProducts,
    cartItems: cartItems,
    cartCount: cartCount,
    wishlistItems: wishlistItems,
    wishlistCount: wishlistCount,
    isInWishlist: isInWishlist,
    addToCart: addToCart,
    updateCartQuantity: updateCartQuantity,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    toggleWishlist: toggleWishlist,
    moveWishlistToCart: moveWishlistToCart,
    moveAllWishlistToCart: moveAllWishlistToCart,
    toasts: toasts,
    notify: notify,
    dismissToast: dismissToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be inside StoreProvider')
  return ctx
}
