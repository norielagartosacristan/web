const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem('bayandrop_token')

  const headers = new Headers(options.headers)

  if (options.body instanceof FormData) {
    // Let the browser set the multipart Content-Type and boundary.
    headers.delete('Content-Type')
  } else {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data as T
}

export function getAssetUrl(path: string | null | undefined): string {
  if (!path) return ''

  if (/^https?:\/\//i.test(path)) {
    return path
  }

  const backendOrigin = API_BASE_URL.replace(/\/api\/?$/, '')

  return `${backendOrigin}${path.startsWith('/') ? path : `/${path}`}`
}


export async function apiRequestBlob(endpoint: string): Promise<Blob> {
  const token = localStorage.getItem('bayandrop_token')
  const headers = new Headers()

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'GET',
    headers,
    cache: 'no-store',
  })

  if (!response.ok) {
    let message = 'Unable to load document.'

    try {
      const data = await response.json()
      message = data.message || message
    } catch {
      // Keep the default error message.
    }

    throw new Error(message)
  }

  return response.blob()
}
