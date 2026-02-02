import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { apiRequest } from '../../config/api'
import type { SellerCar } from '../../types/car'

const formatPrice = (value: number) =>
  Number.isNaN(value) ? 'GHS 0' : `GHS ${value.toLocaleString('en-GH')}`

export const CatalogPage = () => {
  const { token } = useAuth()
  const [cars, setCars] = useState<SellerCar[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!token) return

    const loadCars = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await apiRequest<{ cars: SellerCar[] }>('/api/seller/cars', {}, token)
        setCars(data.cars)
      } catch (err) {
        setError((err as Error).message || 'Unable to load your catalog.')
      } finally {
        setLoading(false)
      }
    }

    void loadCars()
  }, [token])

  const filtered = useMemo(() => {
    return cars.filter((car) => {
      if (statusFilter !== 'all' && car.status !== statusFilter) return false
      if (!search.trim()) return true
      const label = [car.make, car.model].filter(Boolean).join(' ').toLowerCase()
      return label.includes(search.toLowerCase())
    })
  }, [cars, statusFilter, search])

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Catalog</h2>
          <p className="text-sm text-slate-500">
            Control what buyers see in the marketplace. Toggle status, feature key cars and
            preview your public catalog.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('draft')}
            className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium ${
              statusFilter === 'draft'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Draft
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('active')}
            className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium ${
              statusFilter === 'active'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Published
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <input
            className="flex-1 min-w-[180px] rounded-full border border-slate-300 px-3 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary/70"
            placeholder="Search by make, model or keyword"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="rounded-full border border-slate-300 px-3 py-2 text-xs text-slate-700"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'draft')}
          >
            <option value="all">All statuses</option>
            <option value="active">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-2">
          {loading ? (
            <p className="text-slate-500">Loading catalog…</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : filtered.length === 0 ? (
            <p className="text-slate-500">
              No cars match your filters yet. Add a car from the &quot;Cars&quot; tab or
              adjust your filters.
            </p>
          ) : (
            filtered.map((car) => (
              <div
                key={car.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2.5"
              >
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold text-slate-900">
                    {[car.make, car.model].filter(Boolean).join(' ')}
                  </div>
                  <div className="text-xs text-slate-500">
                    {car.year} • {car.location || 'Location TBD'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-sm font-semibold text-slate-900">
                    {formatPrice(car.price)}
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      car.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {car.status === 'active' ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

