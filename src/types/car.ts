export interface SellerCar {
  id: number
  make: string | null
  model: string
  year: number
  price: number
  mileage: number | null
  location: string | null
  status: string
  image_urls?: string[]
  body_type?: string | null
  fuel_type?: string | null
  transmission?: string | null
}

