import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { api } from '../utils/api'
import { HERO_IMAGE } from '../utils/media'

// User and Admin login page
function Login() {
  const navigate = useNavigate()
  const store = useStore()

  // Store form input values using useState
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Runs when the user submits the login form
  async function handleLogin(e) {
    e.preventDefault()
    setError('')

    try {
      setSubmitting(true)
      const res = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password: password,
      })

      const user = res.data
      store.saveUserSession(user)
      store.notify('Welcome back, ' + user.name + '.')

      // Send admin users to /admin and normal users to home page
      if (user.Role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err) {
      if (err && err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error)
      } else {
        setError('Login failed. Try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  function handleTogglePassword() {
    setShowPassword(!showPassword)
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-sm">
          <Link
            to="/"
            className="font-display text-xl font-extrabold tracking-tight text-slate-900"
          >
            TechKart
          </Link>

          <h1 className="mt-8 font-display text-3xl font-bold tracking-tight text-slate-900">
            Sign in
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Log in to check your cart, wishlist, and orders.
          </p>

          {error && (
            <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={function (e) {
                  setEmail(e.target.value)
                }}
                placeholder="you@example.com"
                className="h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={function (e) {
                    setPassword(e.target.value)
                  }}
                  placeholder="Enter password"
                  className="h-11 w-full rounded-lg border border-slate-200 pr-10 pl-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleTogglePassword}
                  aria-label="Toggle password"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 h-11 w-full rounded-lg bg-slate-900 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            New to TechKart?{' '}
            <Link to="/register" className="font-semibold text-blue-700 hover:text-blue-800">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-slate-100 lg:block">
        <img
          src={HERO_IMAGE}
          alt="TechKart"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent" />
        <div className="absolute right-10 bottom-10 left-10 text-white">
          <p className="font-display text-2xl font-bold leading-snug">
            Welcome to TechKart.
          </p>
          <p className="mt-2 text-sm text-slate-200">
            Shop gadgets, save items, and track your orders.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
