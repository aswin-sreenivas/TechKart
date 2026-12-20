import { useEffect, useState } from 'react'
import { Download, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import SafeImage from '../../components/SafeImage'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useStore } from '../../context/StoreContext'
import {
  api,
  exportToCsv,
  formatPrice,
  getProductBrand,
  getProductStock,
  getProductTitle,
} from '../../utils/api'

const CATEGORIES = ['All', 'Mobiles', 'Laptops', 'Audio', 'Watches', 'Accessories']
const FORM_CATEGORIES = ['Mobiles', 'Laptops', 'Audio', 'Watches', 'Accessories']

// Admin page to view, add, edit, and delete products
function ViewProducts() {
  const store = useStore()

  // Product list and filter states
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sortBy, setSortBy] = useState('newest')

  // Add / Edit form states
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [formCategory, setFormCategory] = useState('Mobiles')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('15')
  const [image, setImage] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)

  // Delete confirmation states
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Fetch all products from db.json / API
  async function fetchProducts() {
    try {
      const res = await api.get('/products')
      setProducts(Array.isArray(res.data) ? res.data : [])
    } catch {
      store.notify('Could not load products.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Load products when this page opens
  useEffect(function () {
    async function loadFirst() {
      try {
        const res = await api.get('/products')
        setProducts(Array.isArray(res.data) ? res.data : [])
      } catch {
        store.notify('Could not load products.', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadFirst()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function openAdd() {
    setEditing(null)
    setName('')
    setBrand('')
    setFormCategory('Mobiles')
    setPrice('')
    setStock('15')
    setImage('')
    setDescription('')
    setShowForm(true)
  }

  function openEdit(product) {
    setEditing(product)
    setName(getProductTitle(product))
    setBrand(getProductBrand(product))
    setFormCategory(product.category || 'Mobiles')
    if (product.price !== undefined && product.price !== null) {
      setPrice(String(product.price))
    } else {
      setPrice('')
    }
    setStock(String(getProductStock(product)))
    setImage(product.image || '')
    setDescription(product.description || '')
    setShowForm(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!name.trim() || price === '' || Number(price) < 0) {
      store.notify('Enter a valid product name and price.', 'error')
      return
    }

    let cleanStock = Math.floor(Number(stock) || 0)
    if (cleanStock < 0) {
      cleanStock = 0
    }

    const payload = {
      name: name.trim(),
      brand: brand.trim(),
      category: formCategory,
      price: Number(price),
      stock: cleanStock,
      image: image.trim(),
      description: description.trim(),
    }

    try {
      setSaving(true)
      if (editing) {
        const updated = { ...editing, ...payload }
        delete updated.title
        await api.put('/products/' + editing.id, updated)
        store.notify('Updated ' + payload.name + '.')
      } else {
        await api.post('/products', payload)
        store.notify('Added ' + payload.name + '.')
      }
      setShowForm(false)
      setEditing(null)
      await fetchProducts()
      await store.refreshProducts()
    } catch {
      store.notify('Could not save product.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await api.delete('/products/' + deleteTarget.id)

      const remaining = []
      for (let i = 0; i < products.length; i++) {
        if (String(products[i].id) !== String(deleteTarget.id)) {
          remaining.push(products[i])
        }
      }
      setProducts(remaining)
      await store.refreshProducts()
      store.notify('Deleted ' + getProductTitle(deleteTarget) + '.', 'info')
    } catch {
      store.notify('Could not delete product.', 'error')
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  // Filter products by category and search text
  const q = search.trim().toLowerCase()
  const filtered = []
  for (let i = 0; i < products.length; i++) {
    const item = products[i]
    const matchCat = category === 'All' || item.category === category
    const titleText = getProductTitle(item).toLowerCase()
    const brandText = getProductBrand(item).toLowerCase()
    const idText = String(item.id).toLowerCase()
    const matchSearch =
      !q ||
      titleText.indexOf(q) !== -1 ||
      brandText.indexOf(q) !== -1 ||
      idText.indexOf(q) !== -1

    if (matchCat && matchSearch) {
      filtered.push(item)
    }
  }

  // Sort the filtered products
  if (sortBy === 'low-high') {
    filtered.sort(function (a, b) {
      return Number(a.price) - Number(b.price)
    })
  } else if (sortBy === 'high-low') {
    filtered.sort(function (a, b) {
      return Number(b.price) - Number(a.price)
    })
  } else if (sortBy === 'a-z') {
    filtered.sort(function (a, b) {
      const nameA = getProductTitle(a).toLowerCase()
      const nameB = getProductTitle(b).toLowerCase()
      if (nameA < nameB) return -1
      if (nameA > nameB) return 1
      return 0
    })
  } else if (sortBy === 'stock-low') {
    filtered.sort(function (a, b) {
      return getProductStock(a) - getProductStock(b)
    })
  } else {
    filtered.reverse()
  }

  function handleExport() {
    const rows = []
    for (let i = 0; i < filtered.length; i++) {
      const p = filtered[i]
      rows.push([
        p.id,
        getProductTitle(p),
        getProductBrand(p),
        p.category,
        Number(p.price) || 0,
        getProductStock(p),
      ])
    }
    exportToCsv(
      'techkart-products.csv',
      ['ID', 'Name', 'Brand', 'Category', 'Price (INR)', 'Stock'],
      rows
    )
    store.notify('Exported CSV.', 'info')
  }

  let submitButtonText = 'Create Product'
  if (saving) {
    submitButtonText = 'Saving...'
  } else if (editing) {
    submitButtonText = 'Save Changes'
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Products
          </h1>
          <p className="mt-1 text-sm text-slate-600">{products.length} products total</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={function (e) {
              setSearch(e.target.value)
            }}
            placeholder="Search by name, brand, or ID..."
            className="h-10 w-full rounded-lg border border-slate-200 pr-3 pl-9 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
            {CATEGORIES.map(function (cat) {
              let tabClass = 'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold '
              if (category === cat) {
                tabClass = tabClass + 'bg-white text-slate-900 shadow-sm'
              } else {
                tabClass = tabClass + 'text-slate-600 hover:text-slate-900'
              }
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={function () {
                    setCategory(cat)
                  }}
                  className={tabClass}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          <select
            value={sortBy}
            onChange={function (e) {
              setSortBy(e.target.value)
            }}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="a-z">Name: A to Z</option>
            <option value="stock-low">Stock: Lowest First</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading products...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-slate-700">No products match your filters.</p>
            <button
              type="button"
              onClick={openAdd}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Add Product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Brand</th>
                  <th className="px-4 py-3.5 text-right">Stock</th>
                  <th className="px-4 py-3.5 text-right">Price</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(function (product) {
                  const title = getProductTitle(product)
                  const stockCount = getProductStock(product)

                  let stockColor = 'text-xs font-semibold text-slate-700'
                  let stockLabel = String(stockCount)
                  if (stockCount === 0) {
                    stockColor = 'text-xs font-semibold text-rose-600'
                    stockLabel = 'Out of stock'
                  } else if (stockCount <= 5) {
                    stockColor = 'text-xs font-semibold text-amber-700'
                  }

                  return (
                    <tr key={product.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                            <SafeImage
                              src={product.image}
                              alt={title}
                              category={product.category}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">{title}</p>
                            <p className="font-mono text-[11px] text-slate-400">ID {product.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{product.category}</td>
                      <td className="px-4 py-3 text-slate-600">{getProductBrand(product)}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={stockColor}>{stockLabel}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {formatPrice(product.price)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={function () {
                              openEdit(product)
                            }}
                            aria-label="Edit"
                            className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={function () {
                              setDeleteTarget(product)
                            }}
                            aria-label="Delete"
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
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

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
          role="dialog"
          onClick={function () {
            setShowForm(false)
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
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {editing ? 'Edit Product' : 'Add Product'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Updates show up on the store right away.
                </p>
              </div>
              <button
                type="button"
                onClick={function () {
                  setShowForm(false)
                }}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={function (e) {
                      setName(e.target.value)
                    }}
                    placeholder="e.g. Samsung Galaxy S25 Ultra"
                    className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={function (e) {
                      setFormCategory(e.target.value)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {FORM_CATEGORIES.map(function (cat) {
                      return (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    })}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Brand
                  </label>
                  <input
                    type="text"
                    value={brand}
                    onChange={function (e) {
                      setBrand(e.target.value)
                    }}
                    placeholder="e.g. Apple, Sony, Dell"
                    className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={price}
                    onChange={function (e) {
                      setPrice(e.target.value)
                    }}
                    placeholder="49999"
                    className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={function (e) {
                      setStock(e.target.value)
                    }}
                    className="h-10 w-full rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Image URL (optional)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={image}
                      onChange={function (e) {
                        setImage(e.target.value)
                      }}
                      placeholder="https://..."
                      className="h-10 flex-1 rounded-lg border border-slate-200 px-3.5 text-sm focus:border-blue-600 focus:outline-none"
                    />
                    <div className="h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      <SafeImage
                        src={image}
                        alt="Preview"
                        category={formCategory}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={function (e) {
                      setDescription(e.target.value)
                    }}
                    placeholder="Short product description..."
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={function () {
                    setShowForm(false)
                  }}
                  className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitButtonText}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete product?"
        description={deleteTarget ? 'Delete "' + getProductTitle(deleteTarget) + '"?' : ''}
        confirmLabel="Delete"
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

export default ViewProducts