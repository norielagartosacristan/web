
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { useAuth } from './auth/AuthContext'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export interface CartItem {
  id: string
  productId: string
  name: string
  storeName: string
  price: number
  image: string
  quantity: number
}

type AddCartProduct = {
  id: string
  name: string
  storeName: string
  price: number
  image: string
}

interface CartContextType {
  items: CartItem[]
  itemCount: number
  subtotal: number
  addToCart: (product: AddCartProduct) => Promise<void>
  increaseQuantity: (id: string) => Promise<void>
  decreaseQuantity: (id: string) => Promise<void>
  removeFromCart: (id: string) => Promise<void>
  clearCart: () => Promise<void>
  refreshCart: () => Promise<void>
}

interface ApiCartItem {
  id: string
  productId: string
  quantity: number
  product: {
    id: string
    name: string
    price: number | string
    image?: string | null
    imageUrl?: string | null
    store?: {
      name?: string
    }
  }
}

interface ApiCart {
  items?: ApiCartItem[]
}

const CartContext = createContext<CartContextType | undefined>(undefined)

function getToken() {
  return localStorage.getItem('bayandrop_token')
}

async function cartRequest(
  endpoint: string,
  method = 'GET',
  body?: unknown,
) {
  const token = getToken()

  if (!token) {
    throw new Error('Please log in to use your cart.')
  }

  const response = await fetch(`${API_URL}/cart${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  })

  const result = await response.json()

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Unable to update your cart.')
  }

  return result
}

function mapCartItems(cart: ApiCart): CartItem[] {
  return (cart.items || []).map((item) => {
    const product = item.product

    return {
      id: item.id,
      productId: item.productId,
      name: product.name,
      storeName: product.store?.name || 'Unknown Store',
      price: Number(product.price),
      image: product.imageUrl || product.image || '',
      quantity: item.quantity,
    }
  })
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const [items, setItems] = useState<CartItem[]>([])

  const isCustomer = user?.role === 'CUSTOMER'

  const refreshCart = useCallback(async () => {
    if (loading) return

    if (!isCustomer || !getToken()) {
      setItems([])
      return
    }

    try {
      const result = await cartRequest('/')
      setItems(mapCartItems(result.data))
    } catch (error) {
      console.error('Failed to load cart:', error)
    }
  }, [isCustomer, loading])

  useEffect(() => {
    if (loading) return

    void refreshCart()

    const handleFocus = () => {
      void refreshCart()
    }

    window.addEventListener('focus', handleFocus)

    return () => {
      window.removeEventListener('focus', handleFocus)
    }
  }, [refreshCart, loading])

  const addToCart = async (product: AddCartProduct) => {
    if (!isCustomer) {
      throw new Error('Customer access required')
    }

    const result = await cartRequest('/items', 'POST', {
      productId: product.id,
      quantity: 1,
    })

    setItems(mapCartItems(result.data))
  }

  const increaseQuantity = async (id: string) => {
    if (!isCustomer) {
      throw new Error('Customer access required')
    }

    const item = items.find((current) => current.id === id)

    if (!item) return

    const result = await cartRequest(`/items/${id}`, 'PATCH', {
      quantity: item.quantity + 1,
    })

    setItems(mapCartItems(result.data))
  }

  const decreaseQuantity = async (id: string) => {
    if (!isCustomer) {
      throw new Error('Customer access required')
    }

    const item = items.find((current) => current.id === id)

    if (!item) return

    if (item.quantity <= 1) {
      await removeFromCart(id)
      return
    }

    const result = await cartRequest(`/items/${id}`, 'PATCH', {
      quantity: item.quantity - 1,
    })

    setItems(mapCartItems(result.data))
  }

  const removeFromCart = async (id: string) => {
    if (!isCustomer) {
      throw new Error('Customer access required')
    }

    const result = await cartRequest(`/items/${id}`, 'DELETE')
    setItems(mapCartItems(result.data))
  }

  const clearCart = async () => {
    if (!isCustomer) {
      throw new Error('Customer access required')
    }

    await cartRequest('/', 'DELETE')
    setItems([])
  }

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0,
  )

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  )

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used inside CartProvider')
  }

  return context
}
