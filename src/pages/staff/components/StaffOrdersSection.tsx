
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  RefreshCw,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  Package,
  Truck,
  XCircle,
  Eye,
  MapPin,
  Phone,
  UserRound,
  CreditCard,
  CalendarDays,
  AlertCircle,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'CANCELLED'

type DeliveryStatus =
  | 'PENDING'
  | 'READY_FOR_PICKUP'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'FAILED'
  | 'CANCELLED'

type PaymentStatus = 'PENDING' | 'COLLECTED' | 'REMITTED' | 'REFUNDED'

interface StoreStaffOrder {
  id: string
  subtotal: number | string
  deliveryFee: number | string
  total: number | string
  status: OrderStatus
  createdAt: string
  order: {
    id: string
    orderNumber: string
    createdAt: string
    customer: {
      firstName: string
      lastName: string
      phone: string | null
    }
    address: {
      recipientName: string
      recipientPhone: string
      streetAddress: string
      landmark: string | null
      barangay: {
        name: string
        municipality: {
          name: string
          province: string
        }
      } | null
    } | null
  }
  items: {
    id: string
    productName: string
    quantity: number
    unitPrice: number | string
    lineTotal: number | string
    product: {
      id: string
      name: string
      image: string | null
    }
  }[]
  delivery: {
    id: string
    status: DeliveryStatus
    riderId: string | null
    pickupTime: string | null
    deliveredAt: string | null
    deliveryNotes: string | null
  } | null
  codPayment: {
    id: string
    amount: number | string
    status: PaymentStatus
    collectedAt: string | null
    remittedAt: string | null
    reference: string | null
  } | null
}

interface OrdersResponse {
  success: boolean
  data: StoreStaffOrder[]
  message?: string
}

interface StaffOrdersSectionProps {
  storeId: string
  permissions: string[]
}

type StatusFilter = 'ALL' | OrderStatus

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All Orders' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

function money(value: number | string | null | undefined) {
  return `₱${Number(value ?? 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function statusLabel(status: string) {
  return status.replaceAll('_', ' ')
}

function statusClass(status: string) {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 ring-amber-200'
    case 'CONFIRMED':
      return 'bg-blue-50 text-blue-700 ring-blue-200'
    case 'PROCESSING':
      return 'bg-violet-50 text-violet-700 ring-violet-200'
    case 'READY_FOR_PICKUP':
      return 'bg-cyan-50 text-cyan-700 ring-cyan-200'
    case 'ASSIGNED':
    case 'PICKED_UP':
    case 'IN_TRANSIT':
      return 'bg-indigo-50 text-indigo-700 ring-indigo-200'
    case 'COMPLETED':
    case 'DELIVERED':
    case 'COLLECTED':
    case 'REMITTED':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    case 'CANCELLED':
    case 'FAILED':
    case 'REFUNDED':
      return 'bg-red-50 text-red-700 ring-red-200'
    default:
      return 'bg-slate-100 text-slate-600 ring-slate-200'
  }
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${statusClass(status)}`}
    >
      {statusLabel(status)}
    </span>
  )
}

export default function StaffOrdersSection({
  storeId,
  permissions,
}: StaffOrdersSectionProps) {
  const [orders, setOrders] = useState<StoreStaffOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<StatusFilter>('ALL')
  const [selectedOrder, setSelectedOrder] =
    useState<StoreStaffOrder | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  const hasPermission = (permission: string) =>
    permissions.includes(permission)

  const loadOrders = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await apiRequest<OrdersResponse>(
        `/staff/stores/${storeId}/orders`,
      )

      if (!response.success || !Array.isArray(response.data)) {
        throw new Error(response.message || 'Invalid orders response.')
      }

      setOrders(response.data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load store orders.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [storeId])

  useEffect(() => {
    void loadOrders()
  }, [loadOrders])

  const counts = useMemo(() => {
    return {
      ALL: orders.length,
      PENDING: orders.filter((order) => order.status === 'PENDING').length,
      CONFIRMED: orders.filter((order) => order.status === 'CONFIRMED').length,
      PROCESSING: orders.filter((order) => order.status === 'PROCESSING').length,
      COMPLETED: orders.filter((order) => order.status === 'COMPLETED').length,
      CANCELLED: orders.filter((order) => order.status === 'CANCELLED').length,
    }
  }, [orders])

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase()

    return orders.filter((order) => {
      const matchesStatus = filter === 'ALL' || order.status === filter

      const customerName =
        `${order.order.customer.firstName} ${order.order.customer.lastName}`
          .toLowerCase()

      const matchesSearch =
        !query ||
        order.order.orderNumber.toLowerCase().includes(query) ||
        customerName.includes(query)

      return matchesStatus && matchesSearch
    })
  }, [orders, filter, search])

  async function runAction(
    order: StoreStaffOrder,
    action: 'accept' | 'processing' | 'ready-for-pickup' | 'reject' | 'cancel',
  ) {
    let reason: string | undefined

    if (action === 'reject' || action === 'cancel') {
      const enteredReason = window.prompt(
        action === 'reject'
          ? 'Please enter the reason for rejecting this order:'
          : 'Please enter the reason for cancelling this order:',
      )

      if (enteredReason === null) return

      reason = enteredReason.trim()

      if (!reason) {
        window.alert('A reason is required.')
        return
      }

      if (reason.length > 500) {
        window.alert('The reason must not exceed 500 characters.')
        return
      }
    } else {
      const confirmed = window.confirm(
        action === 'accept'
          ? 'Accept this order?'
          : action === 'processing'
            ? 'Mark this order as processing?'
            : 'Mark this order as ready for rider pickup?',
      )

      if (!confirmed) return
    }

    setActionLoading(true)
    setError('')

    try {
      const endpoint =
        `/staff/stores/${storeId}/orders/${order.id}/${action}`

      await apiRequest(endpoint, {
        method: 'POST',
        ...(reason
          ? { body: JSON.stringify({ reason }) }
          : {}),
      })

      setSelectedOrder(null)
      await loadOrders(true)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update this order.',
      )
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="text-center">
          <RefreshCw className="mx-auto h-8 w-8 animate-spin text-[#2878E5]" />
          <p className="mt-3 text-sm font-semibold text-[#102A4C]">
            Loading store orders...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102A4C]">
            Order Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review and manage orders from your assigned store.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadOrders(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#102A4C] shadow-sm transition hover:border-blue-200 hover:text-[#2878E5] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Orders
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={() => void loadOrders(true)}
            className="font-bold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {[
          { label: 'All Orders', value: counts.ALL, icon: ShoppingBag },
          { label: 'Pending', value: counts.PENDING, icon: Clock3 },
          { label: 'Confirmed', value: counts.CONFIRMED, icon: CheckCircle2 },
          { label: 'Processing', value: counts.PROCESSING, icon: Package },
          { label: 'Completed', value: counts.COMPLETED, icon: Truck },
          { label: 'Cancelled', value: counts.CANCELLED, icon: XCircle },
        ].map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {item.label}
                </span>
                <Icon className="h-4 w-4 text-[#2878E5]" />
              </div>
              <p className="mt-3 text-2xl font-extrabold text-[#102A4C]">
                {item.value}
              </p>
            </div>
          )
        })}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="relative w-full xl:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order number or customer..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {statusFilters.map((item) => (
                <button
                  type="button"
                  key={item.value}
                  onClick={() => setFilter(item.value)}
                  className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition ${
                    filter === item.value
                      ? 'bg-[#102A4C] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {item.label}
                  <span className="ml-1.5 opacity-70">
                    {counts[item.value]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
              <ShoppingBag className="h-7 w-7 text-[#2878E5]" />
            </div>
            <h3 className="mt-4 font-bold text-[#102A4C]">
              {orders.length === 0 ? 'No Orders Yet' : 'No Matching Orders'}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {orders.length === 0
                ? 'New customer orders for this store will appear here.'
                : 'Try changing your search or selected status filter.'}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Order</th>
                    <th className="px-5 py-4 font-bold">Customer</th>
                    <th className="px-5 py-4 font-bold">Date</th>
                    <th className="px-5 py-4 font-bold">Total</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 text-right font-bold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="transition hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="text-sm font-extrabold text-[#102A4C]">
                          {order.order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.items.length} item(s)
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-slate-700">
                          {order.order.customer.firstName}{' '}
                          {order.order.customer.lastName}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.order.customer.phone || 'No phone number'}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-sm font-extrabold text-[#102A4C]">
                        {money(order.total)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-[#2878E5] transition hover:bg-blue-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {filteredOrders.map((order) => (
                <div key={order.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-extrabold text-[#102A4C]">
                        {order.order.orderNumber}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {order.order.customer.firstName}{' '}
                        {order.order.customer.lastName}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-lg font-extrabold text-[#102A4C]">
                        {money(order.total)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="rounded-lg bg-[#102A4C] px-3 py-2 text-xs font-bold text-white"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
          Showing {filteredOrders.length} of {orders.length} orders
        </div>
      </section>

      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => !actionLoading && setSelectedOrder(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="staff-order-detail-title"
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Order Details
                </p>
                <h2
                  id="staff-order-detail-title"
                  className="mt-1 text-xl font-extrabold text-[#102A4C]"
                >
                  {selectedOrder.order.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setSelectedOrder(null)}
                className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedOrder.status} />
                {selectedOrder.delivery && (
                  <StatusBadge status={selectedOrder.delivery.status} />
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                    <UserRound className="h-4 w-4" />
                    Customer
                  </div>
                  <p className="mt-3 font-bold text-[#102A4C]">
                    {selectedOrder.order.customer.firstName}{' '}
                    {selectedOrder.order.customer.lastName}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                    <Phone className="h-3.5 w-3.5" />
                    {selectedOrder.order.customer.phone || 'No phone number'}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                    <CalendarDays className="h-4 w-4" />
                    Order Date
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#102A4C]">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Payment: COD
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 font-bold text-[#102A4C]">
                  <MapPin className="h-4 w-4 text-[#2878E5]" />
                  Delivery Address
                </h3>
                {selectedOrder.order.address ? (
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="font-bold text-[#102A4C]">
                      {selectedOrder.order.address.recipientName}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {selectedOrder.order.address.recipientPhone}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {selectedOrder.order.address.streetAddress}
                      {selectedOrder.order.address.landmark
                        ? `, ${selectedOrder.order.address.landmark}`
                        : ''}
                      {selectedOrder.order.address.barangay
                        ? `, ${selectedOrder.order.address.barangay.name}, ${selectedOrder.order.address.barangay.municipality.name}, ${selectedOrder.order.address.barangay.municipality.province}`
                        : ''}
                    </p>
                  </div>
                ) : (
                  <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                    No delivery address was saved for this order.
                  </p>
                )}
              </div>

              <div>
                <h3 className="mb-3 font-bold text-[#102A4C]">
                  Ordered Products
                </h3>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {selectedOrder.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3">
                      {item.product.image ? (
                        <img
                          src={item.product.image}
                          alt={item.productName}
                          className="h-14 w-14 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-slate-100">
                          <ShoppingBag className="h-6 w-6 text-slate-400" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#102A4C]">
                          {item.productName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.quantity} × {money(item.unitPrice)}
                        </p>
                      </div>
                      <p className="text-sm font-extrabold text-[#102A4C]">
                        {money(item.lineTotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between py-1.5 text-sm text-slate-600">
                  <span>Subtotal</span>
                  <span>{money(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between py-1.5 text-sm text-slate-600">
                  <span>Delivery Fee</span>
                  <span>{money(selectedOrder.deliveryFee)}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-slate-200 pt-3">
                  <span className="font-bold text-[#102A4C]">Grand Total</span>
                  <span className="text-xl font-extrabold text-[#2878E5]">
                    {money(selectedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 font-bold text-[#102A4C]">
                  <CreditCard className="h-4 w-4 text-[#2878E5]" />
                  Cash on Delivery
                </div>
                {selectedOrder.codPayment ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-600">
                      Amount: {money(selectedOrder.codPayment.amount)}
                    </p>
                    <StatusBadge status={selectedOrder.codPayment.status} />
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">
                    COD payment record is not available.
                  </p>
                )}
              </div>

              {selectedOrder.delivery && (
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 font-bold text-[#102A4C]">
                    <Truck className="h-4 w-4 text-[#2878E5]" />
                    Delivery Information
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-slate-500">
                      Rider assignment
                    </span>
                    <span className="text-sm font-semibold text-[#102A4C]">
                      {selectedOrder.delivery.riderId
                        ? 'Rider assigned'
                        : 'Not yet assigned'}
                    </span>
                  </div>
                  {selectedOrder.delivery.deliveryNotes && (
                    <p className="mt-2 text-sm text-slate-500">
                      {selectedOrder.delivery.deliveryNotes}
                    </p>
                  )}
                </div>
              )}

              <div className="border-t border-slate-100 pt-5">
                <h3 className="mb-3 font-bold text-[#102A4C]">
                  Available Actions
                </h3>

                <div className="flex flex-wrap gap-2">
                  {selectedOrder.status === 'PENDING' &&
                    hasPermission('ORDERS_ACCEPT') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void runAction(selectedOrder, 'accept')}
                        className="rounded-xl bg-[#2878E5] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        Accept Order
                      </button>
                    )}

                  {selectedOrder.status === 'PENDING' &&
                    hasPermission('ORDERS_REJECT') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void runAction(selectedOrder, 'reject')}
                        className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Reject Order
                      </button>
                    )}

                  {selectedOrder.status === 'CONFIRMED' &&
                    hasPermission('ORDERS_UPDATE_STATUS') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void runAction(selectedOrder, 'processing')}
                        className="rounded-xl bg-[#2878E5] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        Start Processing
                      </button>
                    )}

                  {selectedOrder.status === 'PROCESSING' &&
                    selectedOrder.delivery?.status === 'PENDING' &&
                    hasPermission('ORDERS_UPDATE_STATUS') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() =>
                          void runAction(selectedOrder, 'ready-for-pickup')
                        }
                        className="rounded-xl bg-[#2878E5] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        Ready for Pickup
                      </button>
                    )}

                  {['PENDING', 'CONFIRMED', 'PROCESSING'].includes(
                    selectedOrder.status,
                  ) &&
                    hasPermission('ORDERS_CANCEL') && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => void runAction(selectedOrder, 'cancel')}
                        className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancel Order
                      </button>
                    )}

                  {actionLoading && (
                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Updating order...
                    </span>
                  )}

                  {!actionLoading &&
                    !(
                      (selectedOrder.status === 'PENDING' &&
                        (hasPermission('ORDERS_ACCEPT') ||
                          hasPermission('ORDERS_REJECT'))) ||
                      (selectedOrder.status === 'CONFIRMED' &&
                        hasPermission('ORDERS_UPDATE_STATUS')) ||
                      (selectedOrder.status === 'PROCESSING' &&
                        hasPermission('ORDERS_UPDATE_STATUS') &&
                        selectedOrder.delivery?.status === 'PENDING') ||
                      (['PENDING', 'CONFIRMED', 'PROCESSING'].includes(
                        selectedOrder.status,
                      ) &&
                        hasPermission('ORDERS_CANCEL'))
                    ) && (
                      <p className="text-sm text-slate-500">
                        No actions are currently available for this order
                        with your assigned permissions.
                      </p>
                    )}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
