
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

type ApiAuthType = 'customer' | 'internal'

export class ApiError extends Error {
  code?: string

  constructor(message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

function getAuthToken(authType: ApiAuthType): string | null {
  const tokenKey =
    authType === 'internal'
      ? 'movo_internal_token'
      : 'bayandrop_token'

  return localStorage.getItem(tokenKey)
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  authType: ApiAuthType = 'customer',
): Promise<T> {
  const token = getAuthToken(authType)

  const headers = new Headers(options.headers)

  if (options.body instanceof FormData) {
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
  throw new ApiError(
    data.message || 'Something went wrong',
    data.code,
  )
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

export async function apiRequestBlob(
  endpoint: string,
  authType: ApiAuthType = 'customer',
): Promise<Blob> {
  const token = getAuthToken(authType)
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
