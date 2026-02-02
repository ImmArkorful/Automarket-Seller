import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { apiRequest } from '../../config/api'

export const RegisterPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [businessName, setBusinessName] = useState('')
  const [ownerName, setOwnerName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      if (!businessName || !ownerName || !email || !phone || !password || !confirmPassword) {
        throw new Error('Please complete all fields')
      }
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match')
      }

      const data = await apiRequest<{
        token: string
        user: { id: number; email: string; name?: string; phone?: string }
      }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          name: ownerName,
          phone,
        }),
      })

      login(data.token, {
        id: data.user.id,
        email: data.user.email,
        businessName,
        ownerName,
        phone: data.user.phone,
      })
      navigate('/dashboard')
    } catch (err) {
      setError((err as Error).message || 'Unable to create your account. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg border border-slate-200 p-8 space-y-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-secondary uppercase mb-1">
            AutoMarket Seller
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Create your seller account</h1>
          <p className="text-sm text-slate-500 mt-1">
            Register your dealership or car business to start listing vehicles on AutoMarket.
          </p>
        </div>

        <form className="grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={handleSubmit}>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-sm font-medium text-slate-700" htmlFor="businessName">
              Business name
            </label>
            <input
              id="businessName"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/70"
              placeholder="e.g. Premium Auto Garage"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700" htmlFor="ownerName">
              Contact person
            </label>
            <input
              id="ownerName"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/70"
              placeholder="Your full name"
              value={ownerName}
              onChange={(event) => setOwnerName(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700" htmlFor="phone">
              Phone number
            </label>
            <input
              id="phone"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/70"
              placeholder="+233 20 000 0000"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </div>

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
              placeholder="Create a password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700" htmlFor="confirmPassword">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/70"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </div>

          {error ? (
            <p className="text-sm text-red-600 sm:col-span-2">{error}</p>
          ) : null}

          <div className="sm:col-span-2 space-y-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex justify-center items-center rounded-full bg-slate-900 text-white text-sm font-semibold px-4 py-2.5 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Creating your account…' : 'Create seller account'}
            </button>

            <p className="text-xs text-slate-500 text-center">
              Already registered?{' '}
              <Link to="/login" className="font-semibold text-secondary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}

