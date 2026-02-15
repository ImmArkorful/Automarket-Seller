import { useMemo, useState } from 'react'

const formatPrice = (value: number) =>
  Number.isNaN(value) ? 'GHS 0' : `GHS ${value.toLocaleString('en-GH')}`

interface SellerCarPreviewProps {
  form: {
    make: string
    model: string
    year: string
    price: string
    mileage: string
    location: string
    body_type: string
    fuel_type: string
    transmission: string
    status: string
  }
  images: File[]
  isEditing: boolean
  isSaving: boolean
  onBack: () => void
  onSaveDraft: () => void
  onSavePublish: () => void
}

export const SellerCarPreview = ({
  form,
  images,
  isEditing,
  isSaving,
  onBack,
  onSaveDraft,
  onSavePublish,
}: SellerCarPreviewProps) => {
  const imageUrls = useMemo(() => {
    if (images.length > 0) {
      return images.map((file) => URL.createObjectURL(file))
    }
    return ['https://via.placeholder.com/400x280?text=Preview']
  }, [images])

  const [activeIndex, setActiveIndex] = useState(0)
  const safeActiveIndex = Math.max(0, Math.min(activeIndex, imageUrls.length - 1))

  const previewImageUrl = imageUrls[safeActiveIndex]

  const parsedPrice = Number(form.price)
  const displayPrice = formatPrice(Number.isNaN(parsedPrice) ? 0 : parsedPrice)

  const name = [form.make, form.model].filter(Boolean).join(' ') || 'Unnamed Vehicle'

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            {isEditing ? 'Preview updated listing' : 'Preview new listing'}
          </h3>
          <p className="text-xs text-slate-500">
            This is how your car will roughly appear to buyers before you save it.
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-slate-600 hover:text-slate-900 underline"
        >
          Back to editing
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
        {/* Visual card preview */}
        <div className="group relative bg-white rounded-2xl overflow-hidden shadow-lg border border-slate-200">
          <div className="relative w-full h-[260px] overflow-hidden">
            <img
              src={previewImageUrl}
              alt={name}
              className="w-full h-full object-cover"
              onError={(e) => {
                ;(e.target as HTMLImageElement).src =
                  'https://via.placeholder.com/400x260?text=Preview'
              }}
            />

            {/* Image navigation controls */}
            {imageUrls.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => Math.max(prev - 1, 0))}
                  disabled={safeActiveIndex === 0}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 text-white rounded-full w-8 h-8 flex items-center justify-center disabled:opacity-40"
                >
                  <span className="sr-only">Previous image</span>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => Math.min(prev + 1, imageUrls.length - 1))}
                  disabled={safeActiveIndex === imageUrls.length - 1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 text-white rounded-full w-8 h-8 flex items-center justify-center disabled:opacity-40"
                >
                  <span className="sr-only">Next image</span>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            {/* Status badge */}
            <div className="absolute top-4 left-4">
              <span
                className={`inline-block text-[10px] font-semibold backdrop-blur-md px-3 py-1 rounded-full uppercase tracking-wider border ${
                  form.status === 'active'
                    ? 'bg-emerald-500/80 text-white border-emerald-400/50'
                    : 'bg-slate-500/80 text-white border-slate-400/50'
                }`}
              >
                {form.status === 'active' ? 'Published' : 'Draft'}
              </span>
            </div>

            {/* Main content */}
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h4 className="text-lg font-bold text-white line-clamp-1 drop-shadow-lg mb-2">
                {name}
              </h4>
              <div className="flex items-center justify-between">
                <p className="text-xl font-bold text-white drop-shadow-lg">{displayPrice}</p>
                <div className="w-9 h-9 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Details summary */}
        <div className="space-y-3 text-xs">
          {imageUrls.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {imageUrls.map((url, index) => (
                <button
                  key={url + index}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border transition-all ${
                    index === safeActiveIndex
                      ? 'border-slate-900 ring-2 ring-slate-900/40'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img src={url} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="border border-slate-200 rounded-xl p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Make & model</span>
              <span className="font-semibold text-slate-900">
                {name || <span className="text-slate-400">Not set</span>}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Year</span>
              <span className="font-semibold text-slate-900">
                {form.year || <span className="text-slate-400">Not set</span>}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Price</span>
              <span className="font-semibold text-slate-900">
                {form.price ? displayPrice : <span className="text-slate-400">Not set</span>}
              </span>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-3 grid grid-cols-2 gap-2">
            <div>
              <p className="text-slate-500 mb-0.5">Body type</p>
              <p className="font-semibold text-slate-900">
                {form.body_type || <span className="text-slate-400">Not set</span>}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-0.5">Fuel</p>
              <p className="font-semibold text-slate-900">
                {form.fuel_type || <span className="text-slate-400">Not set</span>}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-0.5">Transmission</p>
              <p className="font-semibold text-slate-900">
                {form.transmission || <span className="text-slate-400">Not set</span>}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-0.5">Mileage</p>
              <p className="font-semibold text-slate-900">
                {form.mileage
                  ? `${Number(form.mileage).toLocaleString('en-GH')} km`
                  : <span className="text-slate-400">Not set</span>}
              </p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl p-3 space-y-1.5">
            <p className="text-slate-500 mb-0.5">Location</p>
            <p className="font-semibold text-slate-900">
              {form.location || <span className="text-slate-400">Not set</span>}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onSaveDraft}
              disabled={isSaving}
              className="inline-flex items-center rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              {isSaving ? 'Saving…' : 'Save as draft'}
            </button>
            <button
              type="button"
              onClick={onSavePublish}
              disabled={isSaving}
              className="inline-flex items-center rounded-full bg-slate-900 text-white px-4 py-2 text-xs font-semibold hover:bg-slate-800 disabled:opacity-60"
            >
              {isSaving ? 'Saving…' : isEditing ? 'Update & publish' : 'Save & publish'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

