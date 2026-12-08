
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  RefreshCw,
  ShoppingBag,
  Package,
  MapPin,
  Phone,
  UserRound,
  Clock,
  CheckCircle,
  LoaderCircle,
  Store,
  CalendarDays,
  Search,
  ChevronDown,
  ChevronUp,
  Eye,
  Truck,
} from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

interface MerchantOrderItem {
  id: string
  productName: string
  quantity: number
  unitPrice: number | string
  lineTotal: number | string
  product?: {
    id: string
    name: string
    image: string | null
  } | null
}

interface MerchantOrder {
  id: string
  status: string
  subtotal: number | string
  deliveryFee: number | string
  total: number | string
  createdAt: string
  store: {
    id: string
    name: string
    logo: string | null
  }
  order: {
    id: string
    orderNumber: string
    createdAt: string
    customer: {
      firstName: string
      lastName: string
      phone: string
    }
    address?: {
      recipientName: string
      recipientPhone: string
      streetAddress: string
      landmark: string | null
      barangay?: {
        name: string
        municipality?: {
          name: string
        }
      } | null
    } | null
  }
  items: MerchantOrderItem[]
  delivery?: {
    id: string
    status: string
  } | null
  codPayment?: {
    status: string
    amount: number | string
  } | null
}

type FilterStatus = 'ALL' | 'PENDING' | 'CONFIRMED' | 'PROCESSING'

function formatPrice(value: number | string) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(Number(value || 0))
}

function formatStatus(status: string) {
  return status.replaceAll('_', ' ')
}

function formatDate(date: string) {
  return new Date(date).toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function statusStyles(status: string) {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 ring-amber-200'
    case 'CONFIRMED':
      return 'bg-blue-50 text-blue-700 ring-blue-200'
    case 'PROCESSING':
      return 'bg-violet-50 text-violet-700 ring-violet-200'
    case 'COMPLETED':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    case 'CANCELLED':
      return 'bg-red-50 text-red-700 ring-red-200'
    case 'READY_FOR_PICKUP':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    default:
      return 'bg-slate-50 text-slate-600 ring-slate-200'
  }
}

export default function MerchantOrdersPage() {
  const [orders, setOrders] = useState<MerchantOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [filter, setFilter] = useState<FilterStatus>('ALL')
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const fetchOrders = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)

      setError('')

      const token = localStorage.getItem('bayandrop_token')

      if (!token) {
        throw new Error('Please log in using your merchant account.')
      }

      const response = await fetch(`${API_URL}/merchant/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to retrieve orders.')
      }

      setOrders(result.data || [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while retrieving orders.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  async function updateStatus(
    storeOrderId: string,
    status: 'CONFIRMED' | 'PROCESSING',
  ) {
    try {
      setUpdatingId(storeOrderId)
      setError('')
      setSuccess('')

      const token = localStorage.getItem('bayandrop_token')

      if (!token) {
        throw new Error('Please log in using your merchant account.')
      }

      const response = await fetch(
        `${API_URL}/merchant/orders/${storeOrderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to update order status.')
      }

      setSuccess(`Order successfully updated to ${formatStatus(status)}.`)
      await fetchOrders(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while updating the order.',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  async function markReadyForPickup(storeOrderId: string) {
    try {
      setUpdatingId(storeOrderId)
      setError('')
      setSuccess('')

      const token = localStorage.getItem('bayandrop_token')

      if (!token) {
        throw new Error('Please log in using your merchant account.')
      }

      const response = await fetch(
        `${API_URL}/merchant/orders/${storeOrderId}/ready-for-pickup`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Unable to mark order as ready for pickup.',
        )
      }

      setSuccess('Order successfully marked as READY FOR PICKUP.')
      await fetchOrders(false)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while updating delivery status.',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  function handleRefresh() {
    setRefreshing(true)
    fetchOrders(false)
  }

  const pendingCount = orders.filter(
    (order) => order.status === 'PENDING',
  ).length

  const confirmedCount = orders.filter(
    (order) => order.status === 'CONFIRMED',
  ).length

  const processingCount = orders.filter(
    (order) => order.status === 'PROCESSING',
  ).length

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()

    return orders.filter((order) => {
      const matchesStatus =
        filter === 'ALL' || order.status === filter

      const customerName =
        `${order.order.customer.firstName} ${order.order.customer.lastName}`

      const matchesSearch =
        !query ||
        order.order.orderNumber.toLowerCase().includes(query) ||
        customerName.toLowerCase().includes(query) ||
        order.store.name.toLowerCase().includes(query)

      return matchesStatus && matchesSearch
    })
  }, [orders, filter, search])

  const filters: {
    value: FilterStatus
    label: string
    count: number
  }[] = [
    { value: 'ALL', label: 'All Orders', count: orders.length },
    { value: 'PENDING', label: 'Pending', count: pendingCount },
    { value: 'CONFIRMED', label: 'Confirmed', count: confirmedCount },
    { value: 'PROCESSING', label: 'Processing', count: processingCount },
  ]

  if (loading) {
    return (
      <div className="flex min-h-[350px] flex-col items-center justify-center gap-3">
        <LoaderCircle
          size={32}
          className="animate-spin text-[#2878E5]"
        />
        <p className="text-sm font-medium text-slate-500">
          Loading merchant orders...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2878E5]">
            Order Management
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#102A4C] sm:text-3xl">
            Orders
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor, review and manage customer orders.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-[#102A4C] shadow-sm transition hover:border-[#2878E5] hover:bg-blue-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </section>

      {/* Notifications */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle size={17} />
          {success}
        </div>
      )}

      {/* Overview */}
      <section className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          title="Pending Orders"
          value={pendingCount}
          description="Awaiting confirmation"
          color="amber"
          icon={Clock}
        />
        <MetricCard
          title="Confirmed Orders"
          value={confirmedCount}
          description="Accepted by your store"
          color="blue"
          icon={CheckCircle}
        />
        <MetricCard
          title="Processing Orders"
          value={processingCount}
          description="Currently being prepared"
          color="purple"
          icon={Package}
        />
      </section>

      {/* Order management panel */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#102A4C]">
                Order List
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredOrders.length} of {orders.length} orders displayed
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order, customer or store..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#2878E5] focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${
                  filter === item.value
                    ? 'bg-[#102A4C] text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-[#2878E5] hover:bg-blue-50 hover:text-[#2878E5]'
                }`}
              >
                {item.label}
                <span
                  className={`rounded-md px-2 py-0.5 text-xs ${
                    filter === item.value
                      ? 'bg-white/15 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filteredOrders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-[#2878E5]">
              <ShoppingBag size={26} />
            </div>
            <h3 className="mt-4 font-bold text-[#102A4C]">
              No orders found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try another search term or order status filter.
            </p>
            {(search || filter !== 'ALL') && (
              <button
                onClick={() => {
                  setSearch('')
                  setFilter('ALL')
                }}
                className="mt-4 text-sm font-semibold text-[#2878E5] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Order
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Customer
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Store
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Date
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Items
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Total
                  </th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => {
                  const customer = order.order.customer
                  const isExpanded = expandedId === order.id
                  const isUpdating = updatingId === order.id

                  return (
                    <>
                      <tr
                        key={order.id}
                        className={`transition hover:bg-blue-50/30 ${
                          isExpanded ? 'bg-blue-50/30' : ''
                        }`}
                      >
                        <td className="px-5 py-5">
                          <p className="font-bold text-[#102A4C]">
                            {order.order.orderNumber}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            COD
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <p className="font-semibold text-slate-800">
                            {customer.firstName} {customer.lastName}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {customer.phone}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                            <Store size={15} className="text-[#2878E5]" />
                            {order.store.name}
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <p className="whitespace-nowrap text-sm text-slate-700">
                            {new Date(order.order.createdAt).toLocaleDateString(
                              'en-PH',
                              {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              },
                            )}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {new Date(order.order.createdAt).toLocaleTimeString(
                              'en-PH',
                              {
                                hour: '2-digit',
                                minute: '2-digit',
                              },
                            )}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700">
                            {order.items.length} item(s)
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <p className="whitespace-nowrap text-sm font-bold text-[#102A4C]">
                            {formatPrice(order.total)}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${statusStyles(order.status)}`}
                          >
                            {formatStatus(order.status)}
                          </span>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() =>
                                setExpandedId(
                                  isExpanded ? null : order.id,
                                )
                              }
                              aria-expanded={isExpanded}
                              title="View order details"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#2878E5] hover:bg-blue-50 hover:text-[#2878E5]"
                            >
                              <Eye size={15} />
                              Details
                              {isExpanded ? (
                                <ChevronUp size={14} />
                              ) : (
                                <ChevronDown size={14} />
                              )}
                            </button>

                            {order.status === 'PENDING' && (
                              <button
                                onClick={() =>
                                  updateStatus(order.id, 'CONFIRMED')
                                }
                                disabled={isUpdating}
                                className="rounded-lg bg-[#2878E5] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1D65C5] disabled:opacity-50"
                              >
                                {isUpdating ? (
                                  <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                  />
                                ) : (
                                  'Confirm'
                                )}
                              </button>
                            )}

                            {order.status === 'CONFIRMED' && (
                              <button
                                onClick={() =>
                                  updateStatus(order.id, 'PROCESSING')
                                }
                                disabled={isUpdating}
                                className="rounded-lg bg-[#102A4C] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#193E68] disabled:opacity-50"
                              >
                                {isUpdating ? (
                                  <LoaderCircle
                                    size={15}
                                    className="animate-spin"
                                  />
                                ) : (
                                  'Process'
                                )}
                              </button>
                            )}

                            {order.status === 'PROCESSING' &&
                              order.delivery?.status === 'PENDING' && (
                                <button
                                  onClick={() =>
                                    markReadyForPickup(order.id)
                                  }
                                  disabled={isUpdating}
                                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  {isUpdating ? (
                                    <LoaderCircle
                                      size={15}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    'Ready'
                                  )}
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>

                      {/* Expandable details */}
                      {isExpanded && (
                        <tr key={`${order.id}-details`}>
                          <td colSpan={8} className="bg-slate-50/80 px-5 py-6">
                            <div className="grid gap-7 lg:grid-cols-3">
                              <div>
                                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#102A4C]">
                                  <UserRound
                                    size={17}
                                    className="text-[#2878E5]"
                                  />
                                  Customer & Delivery
                                </h3>

                                <div className="space-y-3 text-sm">
                                  <p className="font-semibold text-slate-800">
                                    {customer.firstName} {customer.lastName}
                                  </p>

                                  <p className="flex items-center gap-2 text-slate-600">
                                    <Phone size={15} />
                                    {customer.phone}
                                  </p>

                                  {order.order.address && (
                                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                                      <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                        <MapPin size={15} className="text-[#2878E5]" />
                                        Delivery Address
                                      </p>

                                      <p className="font-semibold text-slate-800">
                                        {order.order.address.recipientName}
                                      </p>
                                      <p className="mt-1 text-slate-600">
                                        {order.order.address.recipientPhone}
                                      </p>
                                      <p className="mt-2 text-slate-600">
                                        {order.order.address.streetAddress}
                                      </p>

                                      {order.order.address.barangay && (
                                        <p className="text-slate-600">
                                          {order.order.address.barangay.name}
                                          {order.order.address.barangay.municipality?.name
                                            ? `, ${order.order.address.barangay.municipality.name}`
                                            : ''}
                                        </p>
                                      )}

                                      {order.order.address.landmark && (
                                        <p className="mt-2 text-xs text-slate-500">
                                          Landmark: {order.order.address.landmark}
                                        </p>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div>
                                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#102A4C]">
                                  <Package
                                    size={17}
                                    className="text-[#FF9F43]"
                                  />
                                  Ordered Products
                                </h3>

                                <div className="space-y-3">
                                  {order.items.map((item) => (
                                    <div
                                      key={item.id}
                                      className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 last:border-0"
                                    >
                                      <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-800">
                                          {item.product?.name || item.productName}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                          {item.quantity} × {formatPrice(item.unitPrice)}
                                        </p>
                                      </div>

                                      <p className="shrink-0 text-sm font-bold text-[#102A4C]">
                                        {formatPrice(item.lineTotal)}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#102A4C]">
                                  <ShoppingBag
                                    size={17}
                                    className="text-[#2878E5]"
                                  />
                                  Payment Summary
                                </h3>

                                <div className="rounded-xl border border-slate-200 bg-white p-4">
                                  <div className="space-y-3 text-sm">
                                    <div className="flex justify-between text-slate-500">
                                      <span>Subtotal</span>
                                      <span>{formatPrice(order.subtotal)}</span>
                                    </div>

                                    <div className="flex justify-between text-slate-500">
                                      <span>Delivery Fee</span>
                                      <span>{formatPrice(order.deliveryFee)}</span>
                                    </div>

                                    <div className="flex justify-between border-t border-slate-100 pt-3 font-bold text-[#102A4C]">
                                      <span>Total</span>
                                      <span className="text-lg text-[#2878E5]">
                                        {formatPrice(order.total)}
                                      </span>
                                    </div>

                                    <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#2878E5]">
                                      Cash on Delivery (COD)
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
                                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Delivery Status
                                  </p>
                                  <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#102A4C]">
                                    <Truck size={16} className="text-[#2878E5]" />
                                    {formatStatus(order.delivery?.status || 'PENDING')}
                                  </p>
                                  <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                                    <CalendarDays size={14} />
                                    {formatDate(order.order.createdAt)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Showing {filteredOrders.length} of {orders.length} orders
          </p>
          <p className="text-xs font-medium text-slate-400">
            MOVO GO Merchant Center
          </p>
        </div>
      </section>
    </div>
  )
}

function MetricCard({
  title,
  value,
  description,
  color,
  icon: Icon,
}: {
  title: string
  value: number
  description: string
  color: 'amber' | 'blue' | 'purple'
  icon: typeof Clock
}) {
  const styles = {
    amber: {
      icon: 'bg-amber-50 text-amber-600',
      number: 'text-amber-700',
      border: 'border-l-amber-400',
    },
    blue: {
      icon: 'bg-blue-50 text-[#2878E5]',
      number: 'text-[#2878E5]',
      border: 'border-l-[#2878E5]',
    },
    purple: {
      icon: 'bg-violet-50 text-violet-600',
      number: 'text-violet-700',
      border: 'border-l-violet-500',
    },
  }

  const style = styles[color]

  return (
    <div
      className={`rounded-xl border border-slate-200 border-l-4 ${style.border} bg-white p-5 shadow-sm`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500">{title}</p>
          <p className={`mt-3 text-3xl font-extrabold ${style.number}`}>
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${style.icon}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  )
}
