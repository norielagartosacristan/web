
import { useCallback, useEffect, useState } from 'react'
import {
  ShoppingBag,
  PhilippinePeso,
  Store,
  Bike,
  Users,
  Clock,
  Truck,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface DashboardStats {
  totalOrders: number
  totalDeliveries: number
  platformRevenue: number
  activeStores: number
  registeredRiders: number
  availableRiders: number
  pendingOrders: number
  activeDeliveries: number
}

interface DashboardResponse {
  success: boolean
  data: {
    stats: DashboardStats
  }
}

const initialStats: DashboardStats = {
  totalOrders: 0,
  totalDeliveries: 0,
  platformRevenue: 0,
  activeStores: 0,
  registeredRiders: 0,
  availableRiders: 0,
  pendingOrders: 0,
  activeDeliveries: 0,
}

const currencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 2,
})

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>(initialStats)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
     const response = await apiRequest<DashboardResponse>(
  '/admin/dashboard/stats',
  {},
  'internal',
)

      setStats(response.data.stats)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard statistics',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const cards = [
    {
      label: 'Total Orders',
      value: stats.totalOrders.toLocaleString('en-PH'),
      description: 'All recorded orders',
      icon: ShoppingBag,
      iconStyle: 'bg-blue-50 text-blue-600',
    },
    {
    label: 'Total Deliveries',
    value: stats.totalDeliveries.toLocaleString('en-PH'),
    description: 'All recorded delivery records',
    icon: Truck,
    iconStyle: 'bg-indigo-50 text-indigo-600',
    },
    {
    label: 'Platform Revenue',
    value: currencyFormatter.format(stats.platformRevenue),
    description: 'MOVO GO share from completed deliveries',
    icon: PhilippinePeso,
    iconStyle: 'bg-green-50 text-green-600',
    },
    {
      label: 'Active Stores',
      value: stats.activeStores.toLocaleString('en-PH'),
      description: 'Currently active stores',
      icon: Store,
      iconStyle: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Registered Riders',
      value: stats.registeredRiders.toLocaleString('en-PH'),
      description: 'Rider profiles registered',
      icon: Bike,
      iconStyle: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Available Riders',
      value: stats.availableRiders.toLocaleString('en-PH'),
      description: 'Ready for assignment',
      icon: Users,
      iconStyle: 'bg-teal-50 text-teal-600',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders.toLocaleString('en-PH'),
      description: 'Awaiting confirmation',
      icon: Clock,
      iconStyle: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Active Deliveries',
      value: stats.activeDeliveries.toLocaleString('en-PH'),
      description: 'Assigned or in transit',
      icon: Truck,
      iconStyle: 'bg-indigo-50 text-indigo-600',
    },
  ]

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-slate-500">
            Welcome to BayanDrop
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Dashboard Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your marketplace operations and performance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh Data
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Unable to load dashboard</p>
            <p className="mt-1">{error}</p>
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>

                  <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                    {loading ? (
                      <span className="inline-block h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
                    ) : error ? (
                      '—'
                    ) : (
                      card.value
                    )}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${card.iconStyle}`}>
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-4 text-xs font-medium text-slate-400">
                {card.description}
              </p>
            </div>
          )
        })}
      </div>

      {/* Operations Summary */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Operations Summary
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Current marketplace activity
            </p>
          </div>

          <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600">
            <Truck size={20} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">
              Riders Available
            </p>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {loading ? '—' : error ? '—' : stats.availableRiders}
              <span className="ml-1 text-sm font-normal text-slate-400">
                / {loading ? '—' : stats.registeredRiders} registered
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-500">
              Orders Awaiting Confirmation
            </p>
            <p className="mt-2 text-xl font-bold text-slate-900">
              {loading ? '—' : error ? '—' : stats.pendingOrders}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
