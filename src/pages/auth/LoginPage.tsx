import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { apiRequest } from '../../config/api'

export const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      const data = await apiRequest<{
        token: string
        user: { id: number; email: string; name?: string; phone?: string }
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      login(data.token, {
        id: data.user.id,
        email: data.user.email,
        businessName: data.user.name || 'My Auto Business',
        ownerName: data.user.name,
        phone: data.user.phone,
      })
      navigate('/dashboard')
    } catch (err) {
      setError((err as Error).message || 'Unable to log you in. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8 space-y-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-secondary uppercase mb-1">
            AutoMarket Seller
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Sign in to your garage</h1>
          <p className="text-sm text-slate-500 mt-1">
            Access your seller dashboard, manage listings and track performance.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/70"
              placeholder="you@business.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/70"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex justify-center items-center rounded-full bg-slate-900 text-white text-sm font-semibold px-4 py-2.5 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Signing you in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-xs text-slate-500 text-center">
          New to AutoMarket?{' '}
          <Link to="/register" className="font-semibold text-secondary hover:underline">
            Create a seller account
          </Link>
        </p>
      </div>
    </div>
  )
}

