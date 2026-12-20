import { Link, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Mobile from './pages/Mobile'
import Laptop from './pages/Laptop'
import Audio from './pages/Audio'
import Watches from './pages/Watches'
import Accessories from './pages/Accessories'
import Cart from './pages/Cart'
import Wishlist from './pages/Wishlist'
import Orders from './pages/Orders'
import Productview from './components/Productview'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Adminroute from './admin/Pages/Adminroute'
import AdminLayout from './admin/Pages/AdminLayout'
import Dashboard from './admin/Pages/Dashboard'
import ViewProducts from './admin/Pages/ViewProducts'
import ManageOrders from './admin/Pages/ManageOrders'
import ManageUsers from './admin/Pages/ManageUsers'

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 py-24 text-center">
        <p className="font-mono text-sm font-semibold text-slate-500">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you requested does not exist or has moved.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Home
        </Link>
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <Routes>
      {/* Storefront Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Category Routes (both singular legacy and plural paths) */}
      <Route path="/mobile" element={<Mobile />} />
      <Route path="/mobiles" element={<Mobile />} />
      <Route path="/laptop" element={<Laptop />} />
      <Route path="/laptops" element={<Laptop />} />
      <Route path="/audio" element={<Audio />} />
      <Route path="/watches" element={<Watches />} />
      <Route path="/accessories" element={<Accessories />} />

      <Route path="/product/:id" element={<Productview />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/orders" element={<Orders />} />

      {/* Protected Admin Routes */}
      <Route
        path="/admin"
        element={
          <Adminroute>
            <AdminLayout />
          </Adminroute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ViewProducts />} />
        <Route path="orders" element={<ManageOrders />} />
        <Route path="users" element={<ManageUsers />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
