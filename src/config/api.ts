const API_BASE_URL =
  import.meta.env.VITE_API_URL ??
  import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, '') ??
  'http://13.218.173.57:3001'

interface ApiError {
  error?: string
  message?: string
}

export async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }

  if (options.headers) {
    const original = options.headers
    if (original instanceof Headers) {
      original.forEach((value, key) => {
        headers[key] = value
      })
    } else if (Array.isArray(original)) {
      for (const [key, value] of original) {
        headers[key] = value
      }
    } else {
      Object.assign(headers, original as Record<string, string>)
    }
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })
  } catch (err) {
    // Network error or CORS error (status 0)
    if (err instanceof TypeError && err.message.includes('Failed to fetch')) {
      throw new Error(
        `Network error: Unable to connect to ${API_BASE_URL}. This may be a CORS issue. Check that the backend allows requests from ${window.location.origin}`
      )
    }
    throw err
  }

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const body = isJson ? ((await response.json()) as ApiError & Record<string, unknown>) : null

  if (!response.ok) {
    const message = body?.error || body?.message || `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return body as T
}

export { API_BASE_URL }

