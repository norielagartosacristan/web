
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { apiRequest } from '../../services/api'

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string
  role: string
  status: string
  createdAt: string
}

interface AuthResponse {
  success: boolean
  message: string
  data: {
    user: User
    token: string
  }
}

interface ProfileResponse {
  success: boolean
  message: string
  data: {
    user: User
  }
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email?: string
  phone: string
  password: string
}

export interface MerchantRegisterInput extends RegisterInput {
  businessName: string
  businessPhone?: string
  businessEmail?: string
  businessAddress: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (identifier: string, password: string) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  registerMerchant: (input: MerchantRegisterInput) => Promise<void>
  logout: () => void
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('bayandrop_token')

      if (!token) {
        setLoading(false)
        return
      }

      try {
        const response = await apiRequest<ProfileResponse>('/auth/me')
        setUser(response.data.user)
      } catch {
        localStorage.removeItem('bayandrop_token')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [])

  async function login(identifier: string, password: string) {
    const response = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    })

    localStorage.setItem('bayandrop_token', response.data.token)
    setUser(response.data.user)
  }

  async function register(input: RegisterInput) {
    const response = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    })

    localStorage.setItem('bayandrop_token', response.data.token)
    setUser(response.data.user)
  }

  async function registerMerchant(input: MerchantRegisterInput) {
    const response = await apiRequest<AuthResponse>(
      '/auth/register/merchant',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
    )

    localStorage.setItem('bayandrop_token', response.data.token)
    setUser(response.data.user)
  }

  function logout() {
    localStorage.removeItem('bayandrop_token')
    setUser(null)
  }

  function updateUser(updatedUser: User) {
    setUser(updatedUser)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        registerMerchant,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
