import { useState } from 'react'
import { Search } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'
import { getProductBrand, getProductTitle } from '../utils/api'

function Accessories() {
  const { products, productsLoading, productsError, refreshProducts } = useStore()
  const [query, setQuery] = useState('')
  const [brandFilter, setBrandFilter] = useState('All')
  const [sortBy, setSortBy] = useState('default')

  const accessories = []
  const brands = ['All']
  for (let i = 0; i < products.length; i++) {
    if (products[i].category === 'Accessories') {
      accessories.push(products[i])
      const brand = getProductBrand(products[i])
      if (brands.indexOf(brand) === -1) {
        brands.push(brand)
      }
    }
  }

  const text = query.trim().toLowerCase()
  const filtered = []
  for (let i = 0; i < accessories.length; i++) {
    const item = accessories[i]
    const brandOk = brandFilter === 'All' || getProductBrand(item) === brandFilter
    const title = getProductTitle(item).toLowerCase()
    const brandName = getProductBrand(item).toLowerCase()
    const desc = String(item.description || '').toLowerCase()
    const searchOk = !text || title.indexOf(text) !== -1 || brandName.indexOf(text) !== -1 || desc.indexOf(text) !== -1
    if (brandOk && searchOk) {
      filtered.push(item)
    }
  }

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
  }

  function resetFilters() {
    setQuery('')
    setBrandFilter('All')
    setSortBy('default')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
              Accessories
            </h1>
            <p className="mt-1 text-sm text-slate-600">Keyboards, mice, chargers, and cables.</p>
          </div>
          {!productsLoading && !productsError && (
            <p className="shrink-0 text-sm font-medium text-slate-500">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={function (e) {
                  setQuery(e.target.value)
                }}
                placeholder="Search accessories..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            {brands.length > 2 && (
              <select
                value={brandFilter}
                onChange={function (e) {
                  setBrandFilter(e.target.value)
                }}
                className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                {brands.map(function (b) {
                  return (
                    <option key={b} value={b}>
                      {b === 'All' ? 'All Brands' : b}
                    </option>
                  )
                })}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            {(query || brandFilter !== 'All' || sortBy !== 'default') && (
              <button
                type="button"
                onClick={resetFilters}
                className="h-10 rounded-lg px-3 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Reset
              </button>
            )}
            <select
              value={sortBy}
              onChange={function (e) {
                setSortBy(e.target.value)
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="default">Sort: Featured</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="a-z">Name: A to Z</option>
            </select>
          </div>
        </div>

        {productsLoading ? (
          <p className="py-12 text-center text-sm text-slate-500">Loading products...</p>
        ) : productsError ? (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
            <p className="text-sm font-medium text-rose-800">{productsError}</p>
            <button
              type="button"
              onClick={refreshProducts}
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-slate-900">No matching products</h2>
            <p className="mt-1 text-sm text-slate-600">Try a different search or brand.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map(function (product) {
              return <ProductCard key={product.id} product={product} />
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default Accessories
