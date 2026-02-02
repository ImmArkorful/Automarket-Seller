import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { apiRequest, API_BASE_URL } from '../../config/api'
import type { SellerCar } from '../../types/car'
import { SellerCarPreview } from '../../components/cars/SellerCarPreview'

const formatPrice = (value: number) =>
  Number.isNaN(value) ? 'GHS 0' : `GHS ${value.toLocaleString('en-GH')}`

export const CarsPage = () => {
  const { token } = useAuth()
  const [cars, setCars] = useState<SellerCar[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isPreviewing, setIsPreviewing] = useState(false)

  const [form, setForm] = useState({
    make: '',
    model: '',
    year: '',
    price: '',
    mileage: '',
    location: '',
    body_type: '',
    fuel_type: '',
    transmission: '',
    status: 'active',
  })
  const [images, setImages] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadingImages, setUploadingImages] = useState<number | null>(null)

  useEffect(() => {
    if (!token) return

    const loadCars = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await apiRequest<{ cars: SellerCar[] }>('/api/seller/cars', {}, token)
        setCars(data.cars)
      } catch (err) {
        setError((err as Error).message || 'Unable to load your cars.')
      } finally {
        setLoading(false)
      }
    }

    void loadCars()
  }, [token])

  const resetForm = () => {
    setForm({
      make: '',
      model: '',
      year: '',
      price: '',
      mileage: '',
      location: '',
      body_type: '',
      fuel_type: '',
      transmission: '',
      status: 'active',
    })
    setImages([])
    setIsAdding(false)
    setEditingId(null)
    setIsPreviewing(false)
  }

  const startEdit = (car: SellerCar) => {
    setForm({
      make: car.make || '',
      model: car.model || '',
      year: String(car.year),
      price: String(car.price),
      mileage: car.mileage ? String(car.mileage) : '',
      location: car.location || '',
      body_type: car.body_type || '',
      fuel_type: car.fuel_type || '',
      transmission: car.transmission || '',
      status: car.status || 'active',
    })
    setImages([])
    setEditingId(car.id)
    setIsAdding(false)
  }

  const handleFieldChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setImages(Array.from(event.target.files))
    }
  }

  const uploadImages = async (carId: number): Promise<string[]> => {
    if (images.length === 0) return []

    const formData = new FormData()
    images.forEach((file) => {
      formData.append('images', file)
    })

    const response = await fetch(`${API_BASE_URL}/api/seller/cars/${carId}/images`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })

    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      throw new Error(body.error || 'Failed to upload images')
    }

    const data = await response.json()
    return data.car.image_urls || []
  }

  const saveCar = async (statusOverride: 'active' | 'draft') => {
    if (!token) return
    setIsSubmitting(true)
    setError(null)

    try {
      const payload = {
        make: form.make || null,
        model: form.model,
        year: Number(form.year),
        price: Number(form.price),
        mileage: form.mileage ? Number(form.mileage) : null,
        location: form.location || null,
        body_type: form.body_type || null,
        fuel_type: form.fuel_type || null,
        transmission: form.transmission || null,
        status: statusOverride,
      }

      if (editingId) {
        // Update existing car
        const data = await apiRequest<{ car: SellerCar }>(
          `/api/seller/cars/${editingId}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          token
        )

        // Upload images if any
        if (images.length > 0) {
          setUploadingImages(editingId)
          try {
            await uploadImages(editingId)
            // Reload cars to get updated image URLs
            const reloadData = await apiRequest<{ cars: SellerCar[] }>(
              '/api/seller/cars',
              {},
              token
            )
            setCars(reloadData.cars)
          } catch (err) {
            console.error('Image upload failed:', err)
            // Car was updated, just images failed
          } finally {
            setUploadingImages(null)
          }
        } else {
          setCars((prev) => prev.map((car) => (car.id === editingId ? data.car : car)))
        }

        resetForm()
      } else {
        // Create new car
        const data = await apiRequest<{ car: SellerCar }>(
          '/api/seller/cars',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          token
        )

        // Upload images if any
        if (images.length > 0) {
          setUploadingImages(data.car.id)
          try {
            await uploadImages(data.car.id)
            // Reload cars to get updated image URLs
            const reloadData = await apiRequest<{ cars: SellerCar[] }>(
              '/api/seller/cars',
              {},
              token
            )
            setCars(reloadData.cars)
          } catch (err) {
            console.error('Image upload failed:', err)
            // Car was created, just images failed
            setCars((prev) => [data.car, ...prev])
          } finally {
            setUploadingImages(null)
          }
        } else {
          setCars((prev) => [data.car, ...prev])
        }

        resetForm()
      }
    } catch (err) {
      setError((err as Error).message || 'Unable to save car.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!token || !confirm('Are you sure you want to delete this car listing?')) return

    try {
      await apiRequest(`/api/seller/cars/${id}`, { method: 'DELETE' }, token)
      setCars((prev) => prev.filter((car) => car.id !== id))
    } catch (err) {
      setError((err as Error).message || 'Unable to delete car.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Your cars</h2>
          <p className="text-sm text-slate-500">
            Manage all vehicles associated with your business. Add new listings or update existing
            ones.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm()
            setIsAdding(true)
          }}
          className="inline-flex items-center rounded-full bg-secondary text-white text-sm font-semibold px-4 py-2.5 hover:bg-orange-600"
        >
          {isAdding ? 'Cancel' : 'Add new car'}
        </button>
      </div>

      {!isPreviewing && (isAdding || editingId !== null) && (
        <form
          onSubmit={(e) => e.preventDefault()}
          className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4 text-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Make (e.g. Toyota)"
              value={form.make}
              onChange={(e) => handleFieldChange('make', e.target.value)}
            />
            <input
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Model (e.g. Corolla)"
              value={form.model}
              onChange={(e) => handleFieldChange('model', e.target.value)}
              required
            />
            <input
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Year"
              type="number"
              value={form.year}
              onChange={(e) => handleFieldChange('year', e.target.value)}
              required
            />
            <input
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Price (GHS)"
              type="number"
              value={form.price}
              onChange={(e) => handleFieldChange('price', e.target.value)}
              required
            />
            <input
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Mileage (km)"
              type="number"
              value={form.mileage}
              onChange={(e) => handleFieldChange('mileage', e.target.value)}
            />
            <input
              className="rounded-xl border border-slate-300 px-3 py-2"
              placeholder="Location (e.g. Accra)"
              value={form.location}
              onChange={(e) => handleFieldChange('location', e.target.value)}
            />
            <select
              className="rounded-xl border border-slate-300 px-3 py-2"
              value={form.body_type}
              onChange={(e) => handleFieldChange('body_type', e.target.value)}
            >
              <option value="">Body type</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Coupe">Coupe</option>
              <option value="Convertible">Convertible</option>
              <option value="Wagon">Wagon</option>
            </select>
            <select
              className="rounded-xl border border-slate-300 px-3 py-2"
              value={form.fuel_type}
              onChange={(e) => handleFieldChange('fuel_type', e.target.value)}
            >
              <option value="">Fuel type</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Electric">Electric</option>
            </select>
            <select
              className="rounded-xl border border-slate-300 px-3 py-2"
              value={form.transmission}
              onChange={(e) => handleFieldChange('transmission', e.target.value)}
            >
              <option value="">Transmission</option>
              <option value="Manual">Manual</option>
              <option value="Automatic">Automatic</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Images (up to 5, jpeg/png/webp)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              multiple
              onChange={handleImageChange}
              className="w-full text-xs"
            />
            {images.length > 0 && (
              <p className="text-xs text-slate-500 mt-1">
                {images.length} file{images.length > 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setIsPreviewing(true)}
              className="inline-flex items-center rounded-full border border-slate-900 text-slate-900 px-4 py-2 text-xs font-semibold hover:bg-slate-900 hover:text-white"
            >
              Preview listing
            </button>
          </div>
        </form>
      )}

      {isPreviewing && (
        <SellerCarPreview
          form={form}
          images={images}
          isEditing={!!editingId}
          isSaving={isSubmitting}
          onBack={() => setIsPreviewing(false)}
          onSaveDraft={() => void saveCar('draft')}
          onSavePublish={() => void saveCar('active')}
        />
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm">
        {loading ? (
          <p className="text-slate-500">Loading your cars…</p>
        ) : error && !isAdding && editingId === null ? (
          <p className="text-red-600">{error}</p>
        ) : cars.length === 0 ? (
          <p className="text-slate-500">
            You don&apos;t have any cars yet. Use &quot;Add new car&quot; to create your first
            listing. Once saved, they&apos;ll appear here and in your catalog.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs md:text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="py-2 pr-3">Model</th>
                  <th className="py-2 pr-3">Year</th>
                  <th className="py-2 pr-3">Price</th>
                  <th className="py-2 pr-3 hidden md:table-cell">Mileage</th>
                  <th className="py-2 pr-3 hidden md:table-cell">Location</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cars.map((car) => (
                  <tr key={car.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-2 pr-3 font-medium text-slate-900">
                      {[car.make, car.model].filter(Boolean).join(' ')}
                    </td>
                    <td className="py-2 pr-3 text-slate-700">{car.year}</td>
                    <td className="py-2 pr-3 text-slate-900">{formatPrice(car.price)}</td>
                    <td className="py-2 pr-3 text-slate-600 hidden md:table-cell">
                      {car.mileage != null ? `${car.mileage.toLocaleString('en-GH')} km` : '—'}
                    </td>
                    <td className="py-2 pr-3 text-slate-600 hidden md:table-cell">
                      {car.location || '—'}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          car.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {car.status}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(car)}
                          disabled={editingId === car.id || uploadingImages === car.id}
                          className="text-xs text-secondary hover:underline disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(car.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                        {uploadingImages === car.id && (
                          <span className="text-xs text-slate-500">Uploading images…</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
