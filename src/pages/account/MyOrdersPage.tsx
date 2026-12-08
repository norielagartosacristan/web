
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  ShoppingBag,
  Eye,
  Loader2,
  RefreshCw,
} from 'lucide-react'
import { useAuth } from '../../context/auth/AuthContext'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

interface StoreOrder {
  id: string
  status: string
  store: {
    name: string
  }
  items: Array<{
    id: string
    productName: string
    quantity: number
    unitPrice: string | number
  }>
}

interface CustomerOrder {
  id: string
  orderNumber: string
  status: string
  subtotal: string | number
  deliveryFee: string | number
  grandTotal: string | number
  paymentMethod: string
  createdAt: string
  storeOrders: StoreOrder[]
}

function formatMoney(value: string | number) {
  return Number(value).toLocaleString('en-PH', {
    style: 'currency',
    currency: 'PHP',
  })
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700'
    case 'CONFIRMED':
      return 'bg-blue-50 text-blue-700'
    case 'PROCESSING':
      return 'bg-indigo-50 text-indigo-700'
    case 'COMPLETED':
      return 'bg-green-50 text-green-700'
    case 'CANCELLED':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}

export default function MyOrdersPage() {
  const { user, loading: authLoading } = useAuth()

  const [orders, setOrders] = useState<CustomerOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadOrders() {
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('bayandrop_token')

      if (!token) {
        throw new Error('Please log in to view your orders.')
      }

      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to load your orders.')
      }

      setOrders(result.data || [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && user) {
      void loadOrders()
    } else if (!authLoading && !user) {
      setLoading(false)
    }
  }, [authLoading, user])

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading your account...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <h1 className="text-xl font-bold">Please login first</h1>
        <Link
          to="/login"
          className="mt-4 font-semibold text-blue-700 hover:underline"
        >
          Go to Login
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8">
          <Link
            to="/account"
            className="text-sm text-blue-700 hover:underline"
          >
            ← Back to My Account
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            My Orders
          </h1>

          <p className="mt-2 text-gray-500">
            View and track your BayanDrop purchases.
          </p>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Order History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {orders.length} order(s)
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadOrders()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white">
            <Loader2
              size={32}
              className="animate-spin text-blue-700"
            />
            <p className="mt-4 text-sm text-gray-500">
              Loading your orders...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="font-semibold text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => void loadOrders()}
              className="mt-4 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-700">
              <ShoppingBag size={36} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              No orders yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              You haven't placed any orders yet. Explore local stores
              and discover products from your community.
            </p>

            <Link
              to="/stores"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
            >
              <ShoppingBag size={17} />
              Explore Stores
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                      Order Number
                    </p>

                    <h3 className="mt-1 font-bold text-gray-900">
                      {order.orderNumber}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleString(
                        'en-PH',
                        {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        },
                      )}
                    </p>
                  </div>

                  <span
                    className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(order.status)}`}
                  >
                    {order.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="space-y-4 p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <Package size={18} className="text-blue-700" />
                    {order.storeOrders.length} Store Order(s)
                  </div>

                  {order.storeOrders.map((storeOrder) => (
                    <div
                      key={storeOrder.id}
                      className="rounded-xl bg-gray-50 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h4 className="font-bold text-gray-900">
                          {storeOrder.store.name}
                        </h4>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(storeOrder.status)}`}
                        >
                          {storeOrder.status}
                        </span>
                      </div>

                      <div className="mt-3 space-y-2">
                        {storeOrder.items.map((item) => (
                          <div
                            key={item.id}
                            className="flex justify-between gap-3 text-sm"
                          >
                            <span className="text-gray-600">
                              {item.productName} × {item.quantity}
                            </span>

                            <span className="font-medium text-gray-900">
                              {formatMoney(
                                Number(item.unitPrice) * item.quantity,
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-4 border-t border-gray-100 bg-gray-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs text-gray-500">
                      {order.paymentMethod} · Grand Total
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-gray-900">
                      {formatMoney(order.grandTotal)}
                    </p>
                  </div>

                  <Link
                    to={`/account/orders/${order.id}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
                  >
                    <Eye size={17} />
                    View Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
