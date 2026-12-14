
import { useCallback, useEffect, useState } from 'react'
import { Eye, Search, RefreshCw, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { apiRequest } from '../../../services/api'

type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'CANCELLED'

interface Customer {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
}

interface Product {
  id: string
  name: string
  image: string | null
}

interface OrderItem {
  id: string
  productName: string
  quantity: number
  unitPrice: string
  lineTotal: string
  product: Product | null
}

interface StoreOrder {
  id: string
  subtotal: string
  deliveryFee: string
  total: string
  status: string
  store: {
    id: string
    name: string
    logo: string | null
  }
  items: OrderItem[]
delivery: {
  id: string
  status: string
  riderId: string | null
  rider: {
    id: string
    user: {
      id: string
      firstName: string
      lastName: string
      phone: string
    }
  } | null
} | null
  codPayment: {
    id: string
    amount: string
    status: string
  } | null
}

interface AdminOrder {
  id: string
  orderNumber: string
  subtotal: string
  deliveryFee: string
  grandTotal: string
  paymentMethod: string
  status: OrderStatus
  createdAt: string
  notes: string | null
  customer: Customer
  address: {
    streetAddress: string
    recipientName: string
    recipientPhone: string
    barangay: {
      name: string
      municipality: {
        name: string
        province: string
      }
    }
  } | null
  storeOrders: StoreOrder[]
}

interface AdminOrdersResponse {
  success: boolean
  data: {
    orders: AdminOrder[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

const statusOptions = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'PROCESSING',
  'COMPLETED',
  'CANCELLED',
]

function formatCurrency(value: string | number) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(Number(value || 0))
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function statusClass(status: string) {
  switch (status) {
    case 'COMPLETED':
    case 'DELIVERED':
    case 'COLLECTED':
    case 'REMlTTED':
    case 'REMITTED':
      return 'bg-green-100 text-green-700'
    case 'PENDING':
    case 'READY_FOR_PICKUP':
      return 'bg-yellow-100 text-yellow-700'
    case 'CANCELLED':
    case 'FAILED':
    case 'REFUNDED':
      return 'bg-red-100 text-red-700'
    case 'PROCESSING':
    case 'CONFIRMED':
    case 'ASSIGNED':
    case 'PICKED_UP':
    case 'IN_TRANSIT':
      return 'bg-blue-100 text-blue-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusClass(status)}`}>
      {status.replaceAll('_', ' ')}
    </span>
  )
}

function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalOrders, setTotalOrders] = useState(0)

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState('')

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
      })

      if (search) params.set('search', search)
      if (status !== 'ALL') params.set('status', status)

    const response = await apiRequest<AdminOrdersResponse>(
      `/admin/orders?${params.toString()}`,
      {},
      'internal',
    )

      setOrders(response.data.orders)
      setTotalPages(response.data.pagination.totalPages)
      setTotalOrders(response.data.pagination.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load orders.')
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => {
    void fetchOrders()
  }, [fetchOrders])

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  const handleStatusChange = (value: string) => {
    setPage(1)
    setStatus(value)
  }

  const handleViewDetails = async (orderId: string) => {
    setSelectedOrder(null)
    setDetailsError('')
    setDetailsLoading(true)

    try {
      const response = await apiRequest<{
        success: boolean
        data: { order: AdminOrder }
      }>(`/admin/orders/${orderId}`)

      setSelectedOrder(response.data.order)
    } catch (err) {
      setDetailsError(
        err instanceof Error ? err.message : 'Unable to load order details.'
      )
    } finally {
      setDetailsLoading(false)
    }
  }

  const getPaymentStatus = (order: AdminOrder) => {
    const payments = order.storeOrders
      .map((storeOrder) => storeOrder.codPayment?.status)
      .filter((value): value is string => Boolean(value))

    if (payments.length === 0) return 'PENDING'

    if (payments.every((value) => value === 'REMITTED')) return 'REMITTED'
    if (payments.every((value) => value === 'COLLECTED')) return 'COLLECTED'
    if (payments.every((value) => value === 'REFUNDED')) return 'REFUNDED'

    if (payments.some((value) => value === 'COLLECTED' || value === 'REMITTED')) {
      return 'PARTIAL'
    }

    return payments[0]
  }

  const getDeliveryStatus = (order: AdminOrder) => {
    const deliveries = order.storeOrders
      .map((storeOrder) => storeOrder.delivery?.status)
      .filter((value): value is string => Boolean(value))

    if (deliveries.length === 0) return 'PENDING'
    if (deliveries.every((value) => value === 'DELIVERED')) return 'DELIVERED'

    return deliveries.length === 1
      ? deliveries[0]
      : `${deliveries.filter((value) => value === 'DELIVERED').length}/${deliveries.length} DELIVERED`
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Orders Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor customer orders across all BayanDrop stores.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchOrders()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm font-medium text-gray-500">Total Orders</p>
        <p className="mt-1 text-3xl font-bold text-gray-900">
          {totalOrders}
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search order number, customer or phone..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Search
          </button>
        </form>

        <select
          value={status}
          onChange={(event) => handleStatusChange(event.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          {statusOptions.map((option) => (
            <option key={option} value={option}>
              {option === 'ALL' ? 'All Statuses' : option.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Order</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Store</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Grand Total</th>
                <th className="px-5 py-4">Order Status</th>
                <th className="px-5 py-4">COD Payment</th>
                <th className="px-5 py-4">Delivery</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-gray-500">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-gray-500">
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {order.orderNumber}
                      <p className="mt-1 text-xs font-normal text-gray-400">
                        {order.paymentMethod}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {order.customer.firstName} {order.customer.lastName}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.customer.phone}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        {order.storeOrders.map((storeOrder) => (
                          <p key={storeOrder.id} className="text-gray-700">
                            {storeOrder.store.name}
                          </p>
                        ))}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-gray-600">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap font-semibold text-gray-900">
                      {formatCurrency(order.grandTotal)}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={getPaymentStatus(order)} />
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={getDeliveryStatus(order)} />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => void handleViewDetails(order.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            Page {page} of {Math.max(totalPages, 1)} · {totalOrders} orders
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {detailsLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="rounded-xl bg-white px-8 py-6 text-sm text-gray-600">
            Loading order details...
          </div>
        </div>
      )}

      {detailsError && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-lg border border-red-200 bg-white p-4 text-sm text-red-700 shadow-lg">
          <div className="flex items-center justify-between gap-4">
            {detailsError}
            <button type="button" onClick={() => setDetailsError('')}>
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Order Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {selectedOrder.orderNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Customer</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {selectedOrder.customer.firstName} {selectedOrder.customer.lastName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {selectedOrder.customer.email}
                  </p>
                  <p className="text-sm text-gray-500">
                    {selectedOrder.customer.phone}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Order Date</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">Payment Method</p>
                  <p className="font-medium text-gray-900">
                    {selectedOrder.paymentMethod}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Delivery Address
                </p>
                {selectedOrder.address ? (
                  <>
                    <p className="mt-2 font-medium text-gray-900">
                      {selectedOrder.address.recipientName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {selectedOrder.address.streetAddress}
                    </p>
                    <p className="text-sm text-gray-600">
                      {selectedOrder.address.barangay.name},{' '}
                      {selectedOrder.address.barangay.municipality.name},{' '}
                      {selectedOrder.address.barangay.municipality.province}
                    </p>
                    <p className="text-sm text-gray-600">
                      {selectedOrder.address.recipientPhone}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-gray-500">
                    No delivery address available.
                  </p>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Store Orders
                </h3>

                <div className="space-y-4">
                  {selectedOrder.storeOrders.map((storeOrder) => (
                    <div key={storeOrder.id} className="rounded-xl border border-gray-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-gray-900">
                          {storeOrder.store.name}
                        </p>
                        <StatusBadge status={storeOrder.status} />
                      </div>

                      <div className="mt-3 divide-y divide-gray-100">
                        {storeOrder.items.map((item) => (
                          <div key={item.id} className="flex justify-between gap-3 py-3 text-sm">
                            <div>
                              <p className="font-medium text-gray-800">
                                {item.productName}
                              </p>
                              <p className="text-xs text-gray-500">
                                Qty: {item.quantity} × {formatCurrency(item.unitPrice)}
                              </p>
                            </div>
                            <p className="whitespace-nowrap font-medium text-gray-900">
                              {formatCurrency(item.lineTotal)}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 space-y-2 border-t border-gray-100 pt-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Store subtotal</span>
                          <span>{formatCurrency(storeOrder.subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Delivery fee</span>
                          <span>{formatCurrency(storeOrder.deliveryFee)}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Store total</span>
                          <span>{formatCurrency(storeOrder.total)}</span>
                        </div>
                      </div>

                     <div className="mt-4 grid gap-4 border-t border-gray-100 pt-3 sm:grid-cols-3">
                        <div>
                            <p className="mb-1 text-xs text-gray-500">Delivery Status</p>
                            <StatusBadge status={storeOrder.delivery?.status ?? 'PENDING'} />
                        </div>

                        <div>
                            <p className="mb-1 text-xs text-gray-500">Assigned Rider</p>

                            {storeOrder.delivery?.rider ? (
                            <>
                                <p className="text-sm font-semibold text-gray-900">
                                {storeOrder.delivery.rider.user.firstName}{' '}
                                {storeOrder.delivery.rider.user.lastName}
                                </p>
                                <p className="mt-1 text-xs text-gray-500">
                                {storeOrder.delivery.rider.user.phone}
                                </p>
                            </>
                            ) : (
                            <p className="text-sm text-gray-400">Not yet assigned</p>
                            )}
                        </div>

                        <div>
                            <p className="mb-1 text-xs text-gray-500">COD Payment</p>
                            <StatusBadge status={storeOrder.codPayment?.status ?? 'PENDING'} />
                        </div>
                        </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-blue-50 p-4">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>
                <div className="mt-2 flex justify-between text-sm text-gray-600">
                  <span>Delivery Fee</span>
                  <span>{formatCurrency(selectedOrder.deliveryFee)}</span>
                </div>
                <div className="mt-3 flex justify-between border-t border-blue-100 pt-3 text-lg font-bold text-gray-900">
                  <span>Grand Total</span>
                  <span>{formatCurrency(selectedOrder.grandTotal)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="mb-1 text-xs text-gray-500">Overall Order Status</p>
                  <StatusBadge status={selectedOrder.status} />
                </div>
                <p className="text-xs text-gray-400">
                  Admin monitoring only · No order modifications
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminOrdersPage
