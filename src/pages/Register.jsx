import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { api } from '../utils/api'
import { HERO_IMAGE } from '../utils/media'

// New user signup page
function Register() {
  const navigate = useNavigate()
  const store = useStore()

  // Store form fields using useState
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Runs when the register form is submitted
  async function handleRegister(e) {
    e.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    try {
      setSubmitting(true)
      const newUser = {
        name: username.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        Cart: [],
        cart: [],
        wishlist: [],
        Role: 'user',
        isblocked: false,
      }

      const res = await api.post('/users', newUser)
      const created = res.data
      store.saveUserSession(created)
      store.notify('Welcome, ' + created.name + '.')
      navigate('/')
    } catch (err) {
      if (err && err.response && err.response.data && err.response.data.error) {
        setError(err.response.data.error)
      } else {
        setError('Registration failed.')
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
            Create account
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Make an account to save items and place orders.
          </p>

          {error && (
            <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={function (e) {
                  setUsername(e.target.value)
                }}
                placeholder="Your name"
                className="h-11 w-full rounded-lg border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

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
                  minLength={6}
                  value={password}
                  onChange={function (e) {
                    setPassword(e.target.value)
                  }}
                  placeholder="At least 6 characters"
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
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-blue-700 hover:text-blue-800">
              Sign in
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
            Join TechKart to track your orders and wishlist.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
