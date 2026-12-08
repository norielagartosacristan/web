
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getAssetUrl } from '../../services/api'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

interface OrderItem {
  id: string
  productName: string
  quantity: number
  unitPrice: number
  product?: {
    name: string
    image: string | null
  } | null
}

interface StoreOrder {
  id: string
  status: string
  subtotal: number
  deliveryFee: number
  total: number
  store: {
    id: string
    name: string
    logo: string | null
  }
  items: OrderItem[]
delivery?: {
  status: string
  trackingNumber?: string | null
  rider?: {
    id: string
    user: {
      id: string
      firstName: string
      lastName: string
      phone: string
    }
  } | null
} | null
  codPayment?: {
    status: string
    amount: number
  } | null
}

interface CustomerOrder {
  id: string
  orderNumber: string
  status: string
  subtotal: number
  deliveryFee: number
  grandTotal: number
  createdAt: string
  address?: {
    fullName?: string
    phone?: string
    addressLine?: string
    landmark?: string | null
    barangay?: {
      name: string
      municipality?: {
        name: string
      }
    }
  } | null
  storeOrders: StoreOrder[]
}

function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(Number(amount || 0))
}

function formatStatus(status: string) {
  return status.replaceAll('_', ' ')
}


function getTrackingProgress(storeOrder: StoreOrder) {
  const deliveryStatus = storeOrder.delivery?.status
  const orderStatus = storeOrder.status

  if (deliveryStatus === 'CANCELLED' || orderStatus === 'CANCELLED') {
    return { index: -1, message: 'This order has been cancelled.' }
  }

  if (deliveryStatus === 'FAILED') {
    return { index: -1, message: 'Delivery attempt failed.' }
  }

  if (deliveryStatus === 'DELIVERED' || orderStatus === 'COMPLETED') {
    return { index: 6, message: 'Your order has been delivered!' }
  }

  if (deliveryStatus === 'IN_TRANSIT') return { index: 5, message: 'Your order is on its way.' }
  if (deliveryStatus === 'PICKED_UP') return { index: 4, message: 'The rider has picked up your order.' }
  if (deliveryStatus === 'ASSIGNED') return { index: 3, message: 'A rider has been assigned.' }
  if (orderStatus === 'PROCESSING') return { index: 2, message: 'The store is preparing your order.' }
  if (orderStatus === 'CONFIRMED') return { index: 1, message: 'The store confirmed your order.' }

  return { index: 0, message: 'Your order has been placed.' }
}

const trackingSteps = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Rider Assigned',
  'Picked Up',
  'In Transit',
  'Delivered',
]


export default function OrderDetailsPage() {
  const { orderId } = useParams()

  const [order, setOrder] = useState<CustomerOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchOrder() {
      try {
        setLoading(true)
        setError('')

        const token = localStorage.getItem('bayandrop_token')

        if (!token) {
          setError('Please log in to view your order.')
          return
        }

        const response = await fetch(`${API_URL}/orders/${orderId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const result = await response.json()

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load order details.')
        }

        setOrder(result.data)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while loading your order.',
        )
      } finally {
        setLoading(false)
      }
    }

    if (orderId) {
      fetchOrder()
    }
  }, [orderId])

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-gray-500">Loading order details...</p>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">
            Unable to load order
          </h2>
          <p className="mt-2 text-sm text-red-600">
            {error || 'Order not found.'}
          </p>
          <Link
            to="/account/orders"
            className="mt-4 inline-block font-medium text-blue-600 hover:underline"
          >
            Back to My Orders
          </Link>
        </div>
      </div>
    )
  }

  const address = order.address

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to="/account/orders"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline"
      >
        ← Back to My Orders
      </Link>

      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Order Details
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Order #{order.orderNumber}
          </p>
        </div>

        <span className="w-fit rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
          {formatStatus(order.status)}
        </span>
      </div>

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 font-semibold text-gray-900">
          Order Information
        </h2>

        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <p className="text-gray-500">Order Number</p>
            <p className="font-medium text-gray-900">
              {order.orderNumber}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Order Date</p>
            <p className="font-medium text-gray-900">
              {new Date(order.createdAt).toLocaleString('en-PH')}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Payment Method</p>
            <p className="font-medium text-gray-900">
              Cash on Delivery (COD)
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-3 font-semibold text-gray-900">
          Delivery Address
        </h2>

        {address ? (
          <div className="space-y-1 text-sm">
            {address.fullName && (
              <p className="font-medium text-gray-900">
                {address.fullName}
              </p>
            )}

            {address.phone && (
              <p className="text-gray-600">{address.phone}</p>
            )}

            {address.addressLine && (
              <p className="text-gray-600">{address.addressLine}</p>
            )}

            {address.barangay && (
              <p className="text-gray-600">
                {address.barangay.name}
                {address.barangay.municipality?.name
                  ? `, ${address.barangay.municipality.name}`
                  : ''}
              </p>
            )}

            {address.landmark && (
              <p className="text-gray-500">
                Landmark: {address.landmark}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No delivery address information available.
          </p>
        )}
      </div>

      <div className="space-y-5">
        {order.storeOrders.map((storeOrder) => (
          <div
            key={storeOrder.id}
            className="overflow-hidden rounded-xl border border-gray-200 bg-white"
          >
            
            <div className="border-b border-gray-100 p-5">
            <h2 className="font-semibold text-gray-900">
                {storeOrder.store.name}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
                Store Order Status:{' '}
                <span className="font-medium text-blue-600">
                {formatStatus(storeOrder.status)}
                </span>
            </p>

            {storeOrder.delivery && (
                <p className="mt-1 text-sm text-gray-500">
                Delivery Status:{' '}
                <span className="font-medium text-gray-800">
                    {formatStatus(storeOrder.delivery.status)}
                </span>
                </p>
            )}

            {storeOrder.delivery?.trackingNumber && (
                <p className="mt-1 text-sm text-gray-500">
                Tracking Number:{' '}
                {storeOrder.delivery.trackingNumber}
                </p>
            )}

            {storeOrder.delivery?.rider && (
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                    <span className="text-lg font-bold">
                    {storeOrder.delivery.rider.user.firstName.charAt(0)}
                    </span>
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-blue-600">
                    Your Delivery Rider
                    </p>

                    <p className="font-semibold text-gray-900">
                    {storeOrder.delivery.rider.user.firstName}{' '}
                    {storeOrder.delivery.rider.user.lastName}
                    </p>

                    <a
                    href={`tel:${storeOrder.delivery.rider.user.phone}`}
                    className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline"
                    >
                    <span>☎</span>
                    {storeOrder.delivery.rider.user.phone}
                    </a>
                </div>
                </div>
            </div>
            )}

            {(() => {
                const progress = getTrackingProgress(storeOrder)

                return (
                <div className="mt-6 rounded-xl bg-gray-50 p-4">
                    <h3 className="mb-3 font-semibold text-gray-900">
                    Order Tracking
                    </h3>

                    {progress.index === -1 ? (
                    <p className="text-sm font-medium text-red-600">
                        {progress.message}
                    </p>
                    ) : (
                    <>
                        <p className="mb-4 text-sm text-blue-700">
                        {progress.message}
                        </p>

                        <div className="space-y-4">
                        {trackingSteps.map((step, index) => {
                            const completed = index <= progress.index
                            const current = index === progress.index

                            return (
                            <div key={step} className="flex items-center gap-3">
                                <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                    completed
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-200 text-gray-500'
                                }`}
                                >
                                {completed ? '✓' : index + 1}
                                </div>

                                <span
                                className={`text-sm ${
                                    current
                                    ? 'font-bold text-blue-700'
                                    : completed
                                        ? 'font-medium text-gray-800'
                                        : 'text-gray-400'
                                }`}
                                >
                                {step}
                                </span>

                                {current && (
                                <span className="ml-auto text-xs font-medium text-blue-600">
                                    Current
                                </span>
                                )}
                            </div>
                            )
                        })}
                        </div>
                    </>
                    )}
                </div>
                )
            })()}
            </div>


            <div className="divide-y divide-gray-100">
              {storeOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-5"
                >
                  {item.product?.image ? (
                   <img
                    src={getAssetUrl(item.product.image)}
                    alt={item.product.name || item.productName}
                    className="h-16 w-16 rounded-lg border border-gray-200 object-cover"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none'
                    }}
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                      No Image
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900">
                      {item.product?.name || item.productName}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-semibold text-gray-900">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-gray-100 bg-gray-50 p-5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{formatPrice(storeOrder.subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Delivery Fee</span>
                <span>{formatPrice(storeOrder.deliveryFee)}</span>
              </div>

              <div className="flex justify-between border-t border-gray-200 pt-3 font-bold text-gray-900">
                <span>Store Total</span>
                <span>{formatPrice(storeOrder.total)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 font-semibold text-gray-900">
          Order Summary
        </h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-600">Delivery Fee</span>
            <span>{formatPrice(order.deliveryFee)}</span>
          </div>

          <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900">
            <span>Grand Total</span>
            <span>{formatPrice(order.grandTotal)}</span>
          </div>
        </div>

        <div className="mt-5 rounded-lg bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-800">
            Cash on Delivery
          </p>
          <p className="mt-1 text-xs text-blue-700">
            Please prepare the exact amount when your order arrives.
          </p>
        </div>
      </div>
    </div>
  )
}
