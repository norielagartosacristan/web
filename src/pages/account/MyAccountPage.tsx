import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../../context/auth/AuthContext'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

interface StoreOrder {
  id: string
  status: string
  store: { name: string }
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
  const {
    user,
    loading: authLoading,
    updateUser,
    logout,
  } = useAuth()
  const navigate = useNavigate()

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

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
      if (!token) throw new Error('Please log in to view your orders.')

      const response = await fetch(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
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
    if (!authLoading && user) void loadOrders()
    else if (!authLoading && !user) setOrdersLoading(false)
  }, [authLoading, user])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
        body: JSON.stringify({ firstName, lastName, email, phone }),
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

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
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
        <h1 className="mt-4 text-xl font-bold text-[#102A4C]">Please login first</h1>
        <Link to="/login" className="mt-4 rounded-xl bg-[#2878E5] px-6 py-3 font-semibold text-white">
          Go to Login
        </Link>
      </div>
    )
  }

  const completedOrders = orders.filter((order) => order.status === 'COMPLETED').length
  const activeOrders = orders.filter(
    (order) => !['COMPLETED', 'CANCELLED'].includes(order.status),
  ).length
  const cancelledOrders = orders.filter((order) => order.status === 'CANCELLED').length
  const recentOrders = orders.slice(0, 4)
  const initials = `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase() || 'U'
  const merchantPath = user.merchant?.isVerified ? '/merchant/dashboard' : '/merchant/apply'
  const merchantLabel = user.merchant?.isVerified
    ? 'Merchant Dashboard'
    : user.merchant?.applicationStatus === 'PENDING'
      ? 'Application Pending'
      : user.merchant?.applicationStatus === 'REJECTED'
        ? 'Resubmit Application'
        : 'Become a Merchant'

  const navItems = [
    { label: 'Overview', href: '/account', icon: LayoutDashboard },
    { label: 'My Orders', href: '/account/orders', icon: Package },
    { label: 'My Addresses', href: '/account/addresses', icon: MapPin },
  ]

  const sidebar = (
    <>
      <Link to="/" className="flex items-center gap-3 px-2 py-2" onClick={() => setMobileMenuOpen(false)}>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2878E5] text-lg font-black text-white">M</span>
        <span className="text-2xl font-black tracking-tight text-[#102A4C]">MOVO<span className="text-[#2878E5]">.</span></span>
      </Link>

      <div className="mt-8 rounded-2xl bg-[#F5F8FC] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102A4C] text-sm font-extrabold text-white">{initials}</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#102A4C]">{user.firstName} {user.lastName}</p>
            <p className="truncate text-xs text-gray-500">{user.email || user.phone}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <ShieldCheck size={14} /> {user.status}
        </div>
      </div>

      <p className="mb-3 mt-8 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-gray-400">Account Menu</p>
      <nav className="space-y-1">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = href === '/account'
          return (
            <Link
              key={href}
              to={href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${active ? 'bg-[#102A4C] text-white shadow-sm' : 'text-gray-600 hover:bg-[#F5F8FC] hover:text-[#102A4C]'}`}
            >
              <Icon size={18} /> {label}
              {active && <ChevronRight size={16} className="ml-auto" />}
            </Link>
          )
        })}
        {user.role === 'CUSTOMER' && (
          <Link to={merchantPath} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-600 transition hover:bg-orange-50 hover:text-[#B96512]">
            <Store size={18} /> <span>{merchantLabel}</span>
          </Link>
        )}
      </nav>

      <div className="mt-auto border-t border-gray-100 pt-5">
        <Link to="/" className="mb-2 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-gray-600 transition hover:bg-[#F5F8FC] hover:text-[#102A4C]" onClick={() => setMobileMenuOpen(false)}>
          <ShoppingBag size={18} /> Back to Marketplace
        </Link>
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50">
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-gray-800">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="sticky top-0 hidden h-screen w-[270px] shrink-0 flex-col border-r border-gray-100 bg-white px-5 py-6 lg:flex">
          {sidebar}
        </aside>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button aria-label="Close navigation" className="absolute inset-0 bg-[#102A4C]/40" onClick={() => setMobileMenuOpen(false)} />
            <aside className="relative flex h-full w-[min(86vw,310px)] flex-col bg-white px-5 py-6 shadow-2xl">
              <button type="button" aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} className="absolute right-4 top-7 rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X size={20} /></button>
              {sidebar}
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-7 sm:py-7 lg:px-10 lg:py-8">
          <header className="mb-7 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button type="button" aria-label="Open navigation" onClick={() => setMobileMenuOpen(true)} className="rounded-xl border border-gray-200 bg-white p-2.5 text-[#102A4C] shadow-sm lg:hidden"><Menu size={21} /></button>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#2878E5]">Customer Portal</p>
                <h1 className="mt-1 text-xl font-extrabold text-[#102A4C] sm:text-2xl">My Account</h1>
              </div>
            </div>
            <Link to="/" className="hidden items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-[#2878E5] hover:text-[#2878E5] sm:inline-flex">
              <ShoppingBag size={16} /> Marketplace
            </Link>
          </header>

          <section className="relative mb-7 overflow-hidden rounded-3xl bg-[#102A4C] p-6 text-white shadow-lg sm:p-8">
            <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full bg-[#2878E5]/25 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 right-1/4 h-48 w-48 rounded-full bg-[#FF9F43]/15 blur-2xl" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-2xl font-black text-white shadow-inner">{initials}</div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-200">Your MOVO Account</p>
                  <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Welcome back, {user.firstName}!</h2>
                  <p className="mt-1 text-sm text-blue-100">Your local marketplace, all in one place.</p>
                </div>
              </div>
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-4 py-2 text-xs font-bold text-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" /> {user.status}
              </div>
            </div>
          </section>

          <section className="mb-8">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#102A4C]">Order Overview</h2>
                <p className="mt-1 text-sm text-gray-500">A quick summary of your purchases.</p>
              </div>
              <button type="button" onClick={() => void loadOrders()} disabled={ordersLoading} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-[#2878E5] hover:text-[#2878E5] disabled:opacity-50">
                <RefreshCw size={15} className={ordersLoading ? 'animate-spin' : ''} /><span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'bg-blue-50 text-[#2878E5]' },
                { label: 'Active Orders', value: activeOrders, icon: Truck, color: 'bg-amber-50 text-amber-600' },
                { label: 'Completed', value: completedOrders, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
                { label: 'Cancelled', value: cancelledOrders, icon: Clock3, color: 'bg-red-50 text-red-500' },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}><Icon size={20} /></div>
                  <p className="mt-4 text-2xl font-extrabold tabular-nums text-[#102A4C]">{ordersLoading ? '—' : value}</p>
                  <p className="mt-1 text-xs font-semibold text-gray-500 sm:text-sm">{label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-8">
            <div className="mb-4 flex items-end justify-between">
              <div><h2 className="text-lg font-extrabold text-[#102A4C]">Recent Orders</h2><p className="mt-1 text-sm text-gray-500">Track your latest purchases.</p></div>
              <Link to="/account/orders" className="inline-flex items-center gap-1 text-sm font-bold text-[#2878E5] hover:text-[#102A4C]">View All <ArrowRight size={16} /></Link>
            </div>
            {ordersLoading ? (
              <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white"><Loader2 className="animate-spin text-[#2878E5]" size={28} /><p className="mt-3 text-sm text-gray-500">Loading your orders...</p></div>
            ) : ordersError ? (
              <div className="rounded-2xl border border-red-100 bg-white p-8 text-center"><p className="font-semibold text-red-600">{ordersError}</p><button type="button" onClick={() => void loadOrders()} className="mt-4 rounded-xl bg-[#2878E5] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#102A4C]">Try Again</button></div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-gray-100 bg-white px-6 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#2878E5]"><ShoppingBag size={27} /></div>
                <h3 className="mt-4 font-bold text-[#102A4C]">No orders yet</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">Your purchases will appear here once you place your first order.</p>
                <Link to="/stores" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#102A4C]">Explore Stores <ArrowRight size={16} /></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <article key={order.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-blue-100 hover:shadow-md sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FC] text-[#2878E5]"><Package size={21} /></div>
                        <div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{order.orderNumber}</p><h3 className="mt-1 font-bold text-[#102A4C]">{order.storeOrders.length} Store Order(s)</h3><p className="mt-1 text-xs text-gray-500">{formatDate(order.createdAt)} · {order.paymentMethod}</p><p className="mt-1 truncate text-sm text-gray-500">{order.storeOrders.map((item) => item.store.name).join(', ')}</p></div>
                      </div>
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="sm:text-right"><p className="text-[11px] text-gray-400">Grand Total</p><p className="mt-1 font-extrabold text-[#102A4C]">{formatMoney(order.grandTotal)}</p><span className={`mt-1 inline-flex rounded-full px-3 py-1 text-[11px] font-bold ring-1 ${getStatusStyle(order.status)}`}>{order.status.replace('_', ' ')}</span></div>
                        <Link to={`/account/orders/${order.id}`} aria-label={`View order ${order.orderNumber}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2878E5] text-white transition hover:bg-[#102A4C]"><Eye size={18} /></Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="mb-8">
            <div className="mb-4"><h2 className="text-lg font-extrabold text-[#102A4C]">Account & Settings</h2><p className="mt-1 text-sm text-gray-500">Quick access to your account tools.</p></div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <Link to="/account/orders" className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2878E5]"><Package size={21} /></div><div className="min-w-0 flex-1"><h3 className="font-bold text-[#102A4C]">My Orders</h3><p className="mt-1 text-xs text-gray-500">View your order history</p></div><ArrowRight size={17} className="text-gray-400 group-hover:text-[#2878E5]" /></Link>
              <Link to="/account/addresses" className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2878E5]"><MapPin size={21} /></div><div className="min-w-0 flex-1"><h3 className="font-bold text-[#102A4C]">My Addresses</h3><p className="mt-1 text-xs text-gray-500">Manage delivery locations</p></div><ArrowRight size={17} className="text-gray-400 group-hover:text-[#2878E5]" /></Link>
              {user.role === 'CUSTOMER' && <Link to={merchantPath} className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#F28A24]"><Store size={21} /></div><div className="min-w-0 flex-1"><h3 className="font-bold text-[#102A4C]">{merchantLabel}</h3><p className="mt-1 text-xs text-gray-500">Manage your merchant account</p></div><ArrowRight size={17} className="text-gray-400 group-hover:text-[#F28A24]" /></Link>}
            </div>
          </section>

          <section id="profile" className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="border-b border-gray-100 px-5 py-5 sm:px-6"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2878E5]"><UserRound size={20} /></div><div><h2 className="text-lg font-extrabold text-[#102A4C]">Personal Information</h2><p className="mt-1 text-xs text-gray-500">Keep your account details up to date.</p></div></div></div>
            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
              {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label htmlFor="firstName" className="mb-2 block text-sm font-semibold text-gray-700">First Name</label><input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required minLength={2} maxLength={50} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#2878E5] focus:bg-white focus:ring-4 focus:ring-blue-50" /></div>
                <div><label htmlFor="lastName" className="mb-2 block text-sm font-semibold text-gray-700">Last Name</label><input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required minLength={2} maxLength={50} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#2878E5] focus:bg-white focus:ring-4 focus:ring-blue-50" /></div>
              </div>
              <div><label htmlFor="email" className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"><Mail size={15} className="text-[#2878E5]" />Email Address</label><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#2878E5] focus:bg-white focus:ring-4 focus:ring-blue-50" /></div>
              <div><label htmlFor="phone" className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700"><Phone size={15} className="text-[#2878E5]" />Mobile Number</label><input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required minLength={10} maxLength={20} className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-[#2878E5] focus:bg-white focus:ring-4 focus:ring-blue-50" /></div>
              <div className="flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-xs text-gray-400"><CalendarDays size={15} />Member since {new Date(user.createdAt).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })}</div><button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#102A4C] disabled:cursor-not-allowed disabled:opacity-60">{saving ? <><Loader2 size={17} className="animate-spin" />Saving...</> : <><Save size={17} />Save Changes</>}</button></div>
            </form>
          </section>
          <footer className="py-8 text-center text-xs text-gray-400">MOVO · Your local marketplace</footer>
        </main>
      </div>
    </div>
  )
}
