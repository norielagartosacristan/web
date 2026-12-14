
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Save,
  Loader2,
  Package,
  ShoppingBag,
  Truck,
  CheckCircle2,
  MapPin,
  Store,
  ArrowRight,
  Eye,
  RefreshCw,
  Clock3,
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

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 ring-amber-200'
    case 'CONFIRMED':
      return 'bg-blue-50 text-blue-700 ring-blue-200'
    case 'PROCESSING':
      return 'bg-indigo-50 text-indigo-700 ring-indigo-200'
    case 'COMPLETED':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    case 'CANCELLED':
      return 'bg-red-50 text-red-700 ring-red-200'
    default:
      return 'bg-gray-100 text-gray-700 ring-gray-200'
  }
}

export default function MyAccountPage() {
  const { user, loading: authLoading, updateUser } = useAuth()

  const [orders, setOrders] = useState<CustomerOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersError, setOrdersError] = useState('')

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return

    setFirstName(user.firstName || '')
    setLastName(user.lastName || '')
    setEmail(user.email || '')
    setPhone(user.phone || '')
  }, [user])

  async function loadOrders() {
    setOrdersLoading(true)
    setOrdersError('')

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
      setOrdersError(
        err instanceof Error ? err.message : 'Something went wrong.',
      )
    } finally {
      setOrdersLoading(false)
    }
  }

  useEffect(() => {
    if (!authLoading && user) {
      void loadOrders()
    } else if (!authLoading && !user) {
      setOrdersLoading(false)
    }
  }, [authLoading, user])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')
    setError('')
    setSaving(true)

    try {
      const token = localStorage.getItem('bayandrop_token')

      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to update profile')
      }

      updateUser(result.data.user)
      setMessage('Your profile has been updated successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC]">
        <Loader2 className="animate-spin text-[#2878E5]" size={32} />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F8FC] px-4">
        <UserRound size={42} className="text-[#2878E5]" />
        <h1 className="mt-4 text-xl font-bold text-[#102A4C]">
          Please login first
        </h1>
        <Link
          to="/login"
          className="mt-4 rounded-xl bg-[#2878E5] px-6 py-3 font-semibold text-white"
        >
          Go to Login
        </Link>
      </div>
    )
  }

  const completedOrders = orders.filter(
    (order) => order.status === 'COMPLETED',
  ).length

  const activeOrders = orders.filter(
    (order) =>
      !['COMPLETED', 'CANCELLED'].includes(order.status),
  ).length

  const cancelledOrders = orders.filter(
    (order) => order.status === 'CANCELLED',
  ).length

  const recentOrders = orders.slice(0, 4)

  return (
    <div className="min-h-screen bg-[#F5F8FC] pb-12">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* Top navigation */}
        <div className="mb-7 flex items-center justify-between">
          <Link
            to="/"
            className="text-xl font-black tracking-tight text-[#102A4C]"
          >
            MOVO<span className="text-[#2878E5]">.</span>
          </Link>

          <Link
            to="/"
            className="text-sm font-semibold text-gray-500 transition hover:text-[#2878E5]"
          >
            Back to Marketplace
          </Link>
        </div>

        {/* Welcome header */}
        <section className="relative mb-7 overflow-hidden rounded-3xl bg-[#102A4C] p-6 text-white shadow-lg sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-[#2878E5]/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-[#FF9F43]/10 blur-2xl" />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#2878E5] text-2xl font-black text-white shadow-lg">
                {user.firstName?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              <div>
                <p className="text-sm font-medium text-blue-200">
                  YOUR MOVO ACCOUNT
                </p>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                  Welcome back, {user.firstName}!
                </h1>
                <p className="mt-1 text-sm text-blue-100">
                  Manage your orders and account information.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-300 sm:self-center">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {user.status}
            </div>
          </div>
        </section>

        {/* Order overview */}
        <section className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[#102A4C]">
                Order Overview
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                A quick look at your purchases.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadOrders()}
              disabled={ordersLoading}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-[#2878E5] hover:text-[#2878E5] disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={ordersLoading ? 'animate-spin' : ''}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2878E5]">
                <ShoppingBag size={21} />
              </div>
              <p className="mt-4 text-3xl font-extrabold text-[#102A4C]">
                {ordersLoading ? '—' : orders.length}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Total Orders
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Truck size={21} />
              </div>
              <p className="mt-4 text-3xl font-extrabold text-[#102A4C]">
                {ordersLoading ? '—' : activeOrders}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Active Orders
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={21} />
              </div>
              <p className="mt-4 text-3xl font-extrabold text-[#102A4C]">
                {ordersLoading ? '—' : completedOrders}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Completed
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-500">
                <Clock3 size={21} />
              </div>
              <p className="mt-4 text-3xl font-extrabold text-[#102A4C]">
                {ordersLoading ? '—' : cancelledOrders}
              </p>
              <p className="mt-1 text-sm font-medium text-gray-500">
                Cancelled
              </p>
            </div>
          </div>
        </section>

        {/* Recent orders */}
        <section className="mb-8">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-[#102A4C]">
                Recent Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Track your latest purchases.
              </p>
            </div>

            <Link
              to="/account/orders"
              className="flex items-center gap-1 text-sm font-bold text-[#2878E5] transition hover:text-[#102A4C]"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {ordersLoading ? (
            <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white">
              <Loader2 className="animate-spin text-[#2878E5]" size={30} />
              <p className="mt-3 text-sm text-gray-500">
                Loading your orders...
              </p>
            </div>
          ) : ordersError ? (
            <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
              <p className="font-semibold text-red-600">{ordersError}</p>
              <button
                type="button"
                onClick={() => void loadOrders()}
                className="mt-4 rounded-xl bg-[#2878E5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#102A4C]"
              >
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#2878E5]">
                <ShoppingBag size={30} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#102A4C]">
                No orders yet
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                Your purchases will appear here once you place your first order.
              </p>
              <Link
                to="/stores"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2878E5] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#102A4C]"
              >
                Explore Stores <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-blue-100 hover:shadow-md"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FC] text-[#2878E5]">
                        <Package size={23} />
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                          {order.orderNumber}
                        </p>
                        <h3 className="mt-1 font-bold text-[#102A4C]">
                          {order.storeOrders.length} Store Order(s)
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {formatDate(order.createdAt)} · {order.paymentMethod}
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                          {order.storeOrders
                            .map((storeOrder) => storeOrder.store.name)
                            .join(', ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="sm:text-right">
                        <p className="text-xs text-gray-400">Grand Total</p>
                        <p className="mt-1 text-lg font-extrabold text-[#102A4C]">
                          {formatMoney(order.grandTotal)}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-bold ring-1 ${getStatusStyle(order.status)}`}
                        >
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>

                      <Link
                        to={`/account/orders/${order.id}`}
                        aria-label={`View order ${order.orderNumber}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2878E5] text-white transition hover:bg-[#102A4C]"
                      >
                        <Eye size={18} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Account settings */}
        <section className="mb-8">
          <div className="mb-4">
            <h2 className="text-xl font-extrabold text-[#102A4C]">
              Account & Settings
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage your personal information and account activities.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              to="/account/orders"
              className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2878E5]">
                <Package size={22} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-[#102A4C]">My Orders</h3>
                <p className="mt-1 text-xs text-gray-500">
                  View your order history
                </p>
              </div>
              <ArrowRight size={18} className="text-gray-400 group-hover:text-[#2878E5]" />
            </Link>

            <Link
              to="/account/addresses"
              className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2878E5]">
                <MapPin size={22} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-[#102A4C]">My Addresses</h3>
                <p className="mt-1 text-xs text-gray-500">
                  Manage delivery locations
                </p>
              </div>
              <ArrowRight size={18} className="text-gray-400 group-hover:text-[#2878E5]" />
            </Link>

            {user.role === 'CUSTOMER' && (
              <Link
                to={
                  user.merchant?.isVerified
                    ? '/merchant/dashboard'
                    : '/merchant/apply'
                }
                className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#F28A24]">
                  <Store size={22} />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-[#102A4C]">
                    {user.merchant?.isVerified
                      ? 'Merchant Dashboard'
                      : user.merchant?.applicationStatus === 'PENDING'
                        ? 'Application Pending'
                        : user.merchant?.applicationStatus === 'REJECTED'
                          ? 'Resubmit Application'
                          : 'Become a Merchant'}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    Manage your merchant account
                  </p>
                </div>
                <ArrowRight size={18} className="text-gray-400 group-hover:text-[#F28A24]" />
              </Link>
            )}
          </div>
        </section>

        {/* Personal information */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-xl font-extrabold text-[#102A4C]">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Keep your account details up to date.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {message && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                {message}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  First Name
                </label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={50}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[#2878E5] focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Last Name
                </label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={50}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[#2878E5] focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Mail size={16} className="text-[#2878E5]" />
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[#2878E5] focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <Phone size={16} className="text-[#2878E5]" />
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                minLength={10}
                maxLength={20}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none transition focus:border-[#2878E5] focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <CalendarDays size={15} />
                Member since {new Date(user.createdAt).toLocaleDateString('en-PH', {
                  month: 'long',
                  year: 'numeric',
                })}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-6 py-3 font-bold text-white shadow-sm transition hover:bg-[#102A4C] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <p className="mt-8 text-center text-xs text-gray-400">
          MOVO · Your local marketplace
        </p>
      </div>
    </div>
  )
}
