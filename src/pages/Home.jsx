import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Truck, RotateCcw, CreditCard } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/StoreContext'
import { CATEGORY_LIST, HERO_IMAGE } from '../utils/media'
import { getProductTitle } from '../utils/api'

const FILTER_TABS = ['All', 'Mobiles', 'Laptops', 'Audio', 'Watches', 'Accessories']

function sortByName(a, b) {
  const nameA = getProductTitle(a).toLowerCase()
  const nameB = getProductTitle(b).toLowerCase()
  if (nameA < nameB) return -1
  if (nameA > nameB) return 1
  return 0
}

function Home() {
  const { products, productsLoading, productsError, refreshProducts } = useStore()
  const [activeCategory, setActiveCategory] = useState('All')
  const [sortBy, setSortBy] = useState('featured')

  const displayedProducts = []
  for (let i = 0; i < products.length; i++) {
    if (activeCategory === 'All' || products[i].category === activeCategory) {
      displayedProducts.push(products[i])
    }
  }

  if (sortBy === 'low-high') {
    displayedProducts.sort(function (a, b) {
      return Number(a.price) - Number(b.price)
    })
  } else if (sortBy === 'high-low') {
    displayedProducts.sort(function (a, b) {
      return Number(b.price) - Number(a.price)
    })
  } else if (sortBy === 'a-z') {
    displayedProducts.sort(sortByName)
  } else if (sortBy === 'z-a') {
    displayedProducts.sort(function (a, b) {
      return sortByName(b, a)
    })
  } else if (sortBy === 'latest') {
    displayedProducts.reverse()
  }

  const visibleSlice = displayedProducts.slice(0, 12)

  function countByCategory(catName) {
    let count = 0
    for (let i = 0; i < products.length; i++) {
      if (products[i].category === catName) {
        count = count + 1
      }
    }
    return count
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-5 pt-6 pb-10 sm:px-8 sm:pt-8">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
            <img
              src={HERO_IMAGE}
              alt="Laptop, phone, and headphones"
              className="h-[420px] w-full object-cover object-center sm:h-[460px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#F8F9FB]/95 via-[#F8F9FB]/80 to-transparent sm:via-[#F8F9FB]/60" />

            <div className="absolute inset-0 flex items-center">
              <div className="max-w-xl px-6 py-10 sm:px-12">
                <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
                  TechKart Store
                </p>
                <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.08]">
                  Find your next gadget.
                </h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-700 sm:text-base">
                  Browse phones, laptops, headphones, smartwatches, and accessories.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#products"
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Shop Now
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <Link
                    to="/laptops"
                    className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    View Laptops
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Categories
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Pick a category to browse products.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {CATEGORY_LIST.map(function (cat) {
              return (
                <Link
                  key={cat.slug}
                  to={cat.path}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white hover:shadow-md"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-3.5">
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700">
                      {cat.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {countByCategory(cat.name)} items
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        <section id="products" className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                All Products
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Showing {visibleSlice.length} of {displayedProducts.length} products
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
                {FILTER_TABS.map(function (tab) {
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={function () {
                        setActiveCategory(tab)
                      }}
                      className={
                        activeCategory === tab
                          ? 'shrink-0 whitespace-nowrap rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm'
                          : 'shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900'
                      }
                    >
                      {tab}
                    </button>
                  )
                })}
              </div>

              <select
                value={sortBy}
                onChange={function (e) {
                  setSortBy(e.target.value)
                }}
                className="h-9 shrink-0 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="latest">Latest Arrivals</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="a-z">Name: A to Z</option>
                <option value="z-a">Name: Z to A</option>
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
          ) : visibleSlice.length === 0 ? (
            <div className="mt-6 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
              <p className="text-sm text-slate-600">No products found.</p>
            </div>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visibleSlice.map(function (product) {
                  return <ProductCard key={product.id} product={product} />
                })}
              </div>

              {activeCategory !== 'All' && (
                <div className="mt-8 text-center">
                  <Link
                    to={'/' + activeCategory.toLowerCase()}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    View all {activeCategory}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </>
          )}
        </section>

        <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
          <div className="grid grid-cols-1 gap-6 border-t border-slate-200 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Free Delivery</h3>
                <p className="mt-1 text-xs text-slate-600">Free shipping on all orders.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">1-Year Warranty</h3>
                <p className="mt-1 text-xs text-slate-600">Standard warranty on all products.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">7-Day Returns</h3>
                <p className="mt-1 text-xs text-slate-600">Easy returns within 7 days of delivery.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-slate-700" />
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Easy Payments</h3>
                <p className="mt-1 text-xs text-slate-600">Pay with UPI, card, or cash on delivery.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default Home
