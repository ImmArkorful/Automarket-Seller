import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { apiRequest, API_BASE_URL } from '../../config/api'
import type { SellerCar } from '../../types/car'

interface DashboardStats {
  activeListings: number
  totalListings: number
  views: number
  leads: number
}

const formatPrice = (value: number) =>
  Number.isNaN(value) ? 'GHS 0' : `GHS ${value.toLocaleString('en-GH')}`

export const DashboardHome = () => {
  const { token } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [cars, setCars] = useState<SellerCar[]>([])
  const [loading, setLoading] = useState(true)
  const [carsLoading, setCarsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return

    const loadStats = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await apiRequest<DashboardStats>('/api/seller/dashboard', {}, token)
        setStats(data)
      } catch (err) {
        setError((err as Error).message || 'Unable to load dashboard statistics.')
      } finally {
        setLoading(false)
      }
    }

    void loadStats()
  }, [token])

  useEffect(() => {
    if (!token) return

    const loadCars = async () => {
      setCarsLoading(true)
      try {
        const data = await apiRequest<{ cars: SellerCar[] }>('/api/seller/cars', {}, token)
        setCars(data.cars)
      } catch (err) {
        console.error('Failed to load cars:', err)
      } finally {
        setCarsLoading(false)
      }
    }

    void loadCars()
  }, [token])

  const getCarImageUrl = (car: SellerCar): string => {
    if (car.image_urls && car.image_urls.length > 0) {
      const firstImage = car.image_urls[0]
      // If it's already a full URL, return it; otherwise prepend API base URL
      if (firstImage.startsWith('http')) {
        return firstImage
      }
      return `${API_BASE_URL}${firstImage}`
    }
    // Placeholder image
    return 'https://via.placeholder.com/400x280?text=No+Image'
  }

  const getCarName = (car: SellerCar): string => {
    return [car.make, car.model].filter(Boolean).join(' ') || 'Unnamed Vehicle'
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Overview</h2>
        <p className="text-sm text-slate-500">
          Track how your dealership is performing across listings, views and leads.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            Active listings
          </p>
          <p className="text-2xl font-semibold text-slate-900">
            {loading ? '—' : stats?.activeListings ?? 0}
          </p>
          <p className="text-xs text-slate-500">Cars currently visible in the marketplace</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            Views (last 30 days)
          </p>
          <p className="text-2xl font-semibold text-slate-900">
            {loading ? '—' : stats?.views ?? 0}
          </p>
          <p className="text-xs text-slate-500">Buyer impressions on your listings</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            Leads (last 30 days)
          </p>
          <p className="text-2xl font-semibold text-slate-900">
            {loading ? '—' : stats?.leads ?? 0}
          </p>
          <p className="text-xs text-slate-500">Enquiries from interested buyers</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Cars Gallery Section */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Your Listings</h3>
          <p className="text-sm text-slate-500">
            Preview how your cars appear to buyers in the marketplace
          </p>
        </div>

        {carsLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-slate-500">Loading your listings…</p>
          </div>
        ) : cars.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <p className="text-slate-500">
              You don&apos;t have any cars listed yet. Add your first car from the &quot;Cars&quot;
              tab.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
              <div
                key={car.id}
                className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-slate-200 hover:border-secondary/50 transform hover:-translate-y-1"
              >
                <div className="relative w-full h-[280px] overflow-hidden">
                  <img
                    src={getCarImageUrl(car)}
                    alt={getCarName(car)}
                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                    onError={(e) => {
                      // Fallback to placeholder if image fails to load
                      ;(e.target as HTMLImageElement).src =
                        'https://via.placeholder.com/400x280?text=No+Image'
                    }}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Status Badge */}
                  <div className="absolute top-4 left-4">
                    <span
                      className={`inline-block text-[10px] font-semibold backdrop-blur-md px-3 py-1 rounded-full uppercase tracking-wider border ${
                        car.status === 'active'
                          ? 'bg-emerald-500/80 text-white border-emerald-400/50'
                          : 'bg-slate-500/80 text-white border-slate-400/50'
                      }`}
                    >
                      {car.status === 'active' ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  {/* Default View - Name and Price */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 group-hover:opacity-0 transition-opacity duration-300">
                    <h3 className="text-xl font-bold text-white line-clamp-1 drop-shadow-lg mb-2">
                      {getCarName(car)}
                    </h3>
                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold text-white drop-shadow-lg">
                        {formatPrice(car.price)}
                      </p>
                      <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
                        <svg
                          className="w-5 h-5 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Hover View - Additional Info */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-black/90 to-transparent">
                    <h3 className="text-lg font-bold text-white line-clamp-1 drop-shadow-lg mb-3">
                      {getCarName(car)}
                    </h3>

                    <div className="grid grid-cols-3 gap-2 mb-3">
                      {car.year && (
                        <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-2 py-1.5 rounded-lg border border-white/20">
                          <svg
                            className="w-3 h-3 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                          </svg>
                          <span className="text-[10px] text-white font-medium">{car.year}</span>
                        </div>
                      )}
                      {car.fuel_type && (
                        <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-2 py-1.5 rounded-lg border border-white/20">
                          <svg
                            className="w-3 h-3 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                          </svg>
                          <span className="text-[10px] text-white font-medium">
                            {car.fuel_type}
                          </span>
                        </div>
                      )}
                      {car.transmission && (
                        <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm px-2 py-1.5 rounded-lg border border-white/20">
                          <svg
                            className="w-3 h-3 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                          </svg>
                          <span className="text-[10px] text-white font-medium">
                            {car.transmission}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-2xl font-bold text-white drop-shadow-lg">
                        {formatPrice(car.price)}
                      </p>
                      <div className="flex items-center gap-2 bg-secondary hover:bg-orange-600 px-4 py-2 rounded-full transition-colors duration-200">
                        <span className="text-xs text-white font-bold uppercase">View</span>
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Info Below Image */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      {car.location || 'Location not set'}
                    </span>
                    {car.mileage != null && (
                      <span className="text-xs text-slate-500">
                        {car.mileage.toLocaleString('en-GH')} km
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
