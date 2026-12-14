
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { apiRequest, ApiError } from '../../services/api'

export interface InternalUser {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string
  role: 'SUPER_ADMIN' | 'MOVO_ADMIN' | 'MOVO_STAFF'
  status: string
  mustChangePassword: boolean
  movoEmployeeProfile?: {
    employeeCode: string
    position: string
    department: string | null
    employmentStatus: string
    permissions: {
      permission: {
        key: string
        name: string
        module: string
      }
    }[]
  } | null
}

interface InternalAuthResponse {
  success: boolean
  message: string
  data: {
    user: InternalUser
    token: string
  }
}

interface InternalMeResponse {
  success: boolean
  data: {
    user: InternalUser
  }
}

interface InternalAuthContextType {
  user: InternalUser | null
  loading: boolean
  login: (identifier: string, password: string) => Promise<InternalUser>
  changePassword: (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ) => Promise<void>
  logout: () => void
}

const InternalAuthContext =
  createContext<InternalAuthContextType | undefined>(undefined)

const INTERNAL_TOKEN_KEY = 'movo_internal_token'

export function InternalAuthProvider({
  children,
}: {
  children: ReactNode
}) {
  const [user, setUser] = useState<InternalUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
  async function loadUser() {
    const token = localStorage.getItem(INTERNAL_TOKEN_KEY)

    if (!token) {
      setLoading(false)
      return
    }

    try {
      const response = await apiRequest<InternalMeResponse>(
        '/internal/auth/me',
        {},
        'internal',
      )

      if (
        !response.success ||
        !response.data.user ||
        !['SUPER_ADMIN', 'MOVO_ADMIN', 'MOVO_STAFF'].includes(
          response.data.user.role,
        )
      ) {
        throw new Error('Invalid internal account')
      }

      setUser(response.data.user)
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === 'PASSWORD_CHANGE_REQUIRED'
      ) {
        // Keep the token. Password change is still allowed.
        setUser(null)
        return
      }

      localStorage.removeItem(INTERNAL_TOKEN_KEY)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  loadUser()
}, [])

  async function login(
    identifier: string,
    password: string,
  ): Promise<InternalUser> {
   const response = await apiRequest<InternalAuthResponse>(
    '/internal/auth/login',
    {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
    },
    'internal',
    )

    const loggedInUser = response.data.user

    if (
      !['SUPER_ADMIN', 'MOVO_ADMIN', 'MOVO_STAFF'].includes(
        loggedInUser.role,
      )
    ) {
      throw new Error('This account is not authorized for the MOVO portal')
    }

    localStorage.setItem(INTERNAL_TOKEN_KEY, response.data.token)
    setUser(loggedInUser)

    return loggedInUser
  }

    async function changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string,
  ): Promise<void> {
    await apiRequest(
      '/internal/auth/change-password',
      {
        method: 'POST',
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      },
      'internal',
    )

    setUser((currentUser) =>
      currentUser
        ? { ...currentUser, mustChangePassword: false }
        : null,
    )
  }

  function logout() {
    localStorage.removeItem(INTERNAL_TOKEN_KEY)
    setUser(null)
  }

  return (
    <InternalAuthContext.Provider
      value={{ user, loading, login, changePassword, logout }}
    >
      {children}
    </InternalAuthContext.Provider>
  )
}

export function useInternalAuth() {
  const context = useContext(InternalAuthContext)

  if (!context) {
    throw new Error(
      'useInternalAuth must be used inside InternalAuthProvider',
    )
  }

  return context
}
