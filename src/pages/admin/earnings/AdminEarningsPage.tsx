
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Wallet,
  PhilippinePeso,
  Truck,
  Bike,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Settings2,
  Search,
  ChevronLeft,
  ChevronRight,
  Save,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface CommissionSettings {
  riderPercentage: number
  platformPercentage: number
  updatedAt: string
}

interface EarningsSummary {
  totalDeliveryFees: number
  totalRiderEarnings: number
  totalPlatformShare: number
  completedDeliveries: number
  ridersWithEarnings: number
  activeRidersWithEarnings: number
}

interface EarningsRecord {
  id: string
  deliveryFee: string
  riderPercentage: string
  platformPercentage: string
  riderAmount: string
  platformAmount: string
  createdAt: string
  rider: {
    id: string
    user: {
      firstName: string
      lastName: string
      email: string | null
      phone: string
    }
  }
  delivery: {
    deliveredAt: string | null
    storeOrder: {
      store: {
        name: string
      }
      order: {
        orderNumber: string
      }
    }
  }
}

interface CommissionResponse {
  success: boolean
  data: CommissionSettings
}

interface SummaryResponse {
  success: boolean
  data: {
    summary: EarningsSummary
  }
}

interface RecordsResponse {
  success: boolean
  data: {
    records: EarningsRecord[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
    }
  }
}

interface UpdateCommissionResponse {
  success: boolean
  message: string
  data: CommissionSettings
}

const initialSummary: EarningsSummary = {
  totalDeliveryFees: 0,
  totalRiderEarnings: 0,
  totalPlatformShare: 0,
  completedDeliveries: 0,
  ridersWithEarnings: 0,
  activeRidersWithEarnings: 0,
}

const currencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatCurrency(value: number | string) {
  return currencyFormatter.format(Number(value) || 0)
}

function formatDate(value: string | null) {
  if (!value) return '—'

  return new Date(value).toLocaleString('en-PH', {
    timeZone: 'Asia/Manila',
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export default function AdminEarningsPage() {
  const [summary, setSummary] = useState(initialSummary)
  const [settings, setSettings] = useState<CommissionSettings | null>(null)
  const [records, setRecords] = useState<EarningsRecord[]>([])

  const [riderPercentage, setRiderPercentage] = useState('80')
  const [platformPercentage, setPlatformPercentage] = useState('20')

  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: '20',
      })

      if (fromDate) query.set('from', fromDate)
      if (toDate) query.set('to', `${toDate}T23:59:59.999`)

      const [commissionResponse, summaryResponse, recordsResponse] =
        await Promise.all([
          apiRequest<CommissionResponse>(
            '/admin/earnings/commission',
             {},
          'internal',
          ),
          apiRequest<SummaryResponse>(
            '/admin/earnings/summary',
             {},
          'internal',
          ),
          apiRequest<RecordsResponse>(
            `/admin/earnings/records?${query.toString()}`,
             {},
         'internal',
          ),
        ])

      setSettings(commissionResponse.data)

      setRiderPercentage(
        String(commissionResponse.data.riderPercentage),
      )

      setPlatformPercentage(
        String(commissionResponse.data.platformPercentage),
      )

      setSummary(summaryResponse.data.summary)
      setRecords(recordsResponse.data.records)
      setTotalPages(
        Math.max(1, recordsResponse.data.pagination.totalPages),
      )
      setTotalRecords(recordsResponse.data.pagination.total)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load earnings data.',
      )
    } finally {
      setLoading(false)
    }
  }, [page, fromDate, toDate])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return records

    return records.filter((record) => {
      const riderName =
        `${record.rider.user.firstName} ${record.rider.user.lastName}`

      const orderNumber =
        record.delivery.storeOrder.order.orderNumber

      const storeName =
        record.delivery.storeOrder.store.name

      return (
        riderName.toLowerCase().includes(term) ||
        orderNumber.toLowerCase().includes(term) ||
        storeName.toLowerCase().includes(term)
      )
    })
  }, [records, search])

  function handleRiderPercentageChange(value: string) {
    setRiderPercentage(value)

    const number = Number(value)

    if (value !== '' && Number.isFinite(number) && number >= 0 && number <= 100) {
      setPlatformPercentage(String(100 - number))
    }
  }

  function handlePlatformPercentageChange(value: string) {
    setPlatformPercentage(value)

    const number = Number(value)

    if (value !== '' && Number.isFinite(number) && number >= 0 && number <= 100) {
      setRiderPercentage(String(100 - number))
    }
  }

  async function handleSaveCommission(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    const rider = Number(riderPercentage)
    const platform = Number(platformPercentage)

    if (
      !Number.isFinite(rider) ||
      !Number.isFinite(platform) ||
      rider < 0 ||
      rider > 100 ||
      platform < 0 ||
      platform > 100 ||
      Math.abs(rider + platform - 100) > 0.001
    ) {
      setError('Commission percentages must total exactly 100%.')
      return
    }

    const confirmed = window.confirm(
      `Save the new commission split?\n\nRider: ${rider}%\nMOVO GO: ${platform}%\n\nThis applies only to future completed deliveries.`,
    )

    if (!confirmed) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const response = await apiRequest<UpdateCommissionResponse>(
        '/admin/earnings/commission',
        {
          method: 'PATCH',
          body: JSON.stringify({
            riderPercentage: rider,
            platformPercentage: platform,
          }),
        },
        'internal'
      )

      setSettings(response.data)
      setSuccess(response.message || 'Commission settings updated.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update commission settings.',
      )
    } finally {
      setSaving(false)
    }
  }

  const summaryCards = [
    {
      label: 'Total Delivery Fees',
      value: formatCurrency(summary.totalDeliveryFees),
      description: 'Gross delivery fees collected',
      icon: Wallet,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Rider Earnings',
      value: formatCurrency(summary.totalRiderEarnings),
      description: 'Total rider commission',
      icon: Bike,
      color: 'bg-green-50 text-green-600',
    },
    {
      label: 'Platform Share',
      value: formatCurrency(summary.totalPlatformShare),
      description: 'MOVO GO commission',
      icon: PhilippinePeso,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      label: 'Completed Deliveries',
      value: summary.completedDeliveries.toLocaleString('en-PH'),
      description: 'Recorded earning transactions',
      icon: Truck,
      color: 'bg-purple-50 text-purple-600',
    },
  ]

  return (
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold tracking-wider text-orange-600">
            ADMIN FINANCE
          </p>

          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Earnings Management
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Monitor rider earnings, platform commissions, and delivery fees.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh Data
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.label}
                  </p>

                  <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900">
                    {loading ? '—' : card.value}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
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

      {/* Additional Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Riders With Earnings
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {loading ? '—' : summary.ridersWithEarnings}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Riders with at least one earning record
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Riders With Earnings
          </p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {loading ? '—' : summary.activeRidersWithEarnings}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Active rider accounts with earning records
          </p>
        </div>
      </div>

      {/* Commission Settings */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
            <Settings2 size={22} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Commission Settings
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Configure how delivery fees are divided.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveCommission} className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Rider Commission (%)
              </label>

              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  value={riderPercentage}
                  onChange={(event) =>
                    handleRiderPercentageChange(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-10 text-lg font-bold text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-slate-400">
                  %
                </span>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                MOVO GO Platform Share (%)
              </label>

              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  required
                  value={platformPercentage}
                  onChange={(event) =>
                    handlePlatformPercentageChange(event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-10 text-lg font-bold text-slate-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-slate-400">
                  %
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-slate-600">
                Commission total
              </span>
              <span className="font-extrabold text-slate-900">
                {(Number(riderPercentage) || 0) +
                  (Number(platformPercentage) || 0)}%
              </span>
            </div>

            <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className="bg-green-500 transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, Number(riderPercentage) || 0))}%`,
                }}
              />
              <div
                className="bg-orange-500 transition-all"
                style={{
                  width: `${Math.min(100, Math.max(0, Number(platformPercentage) || 0))}%`,
                }}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                Rider
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                MOVO GO
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-slate-500">
              New commission rates apply only to future completed deliveries.
              Existing earning records will not be changed.
            </p>

            <button
              type="submit"
              disabled={saving || loading || !settings}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving ? 'Saving...' : 'Save Commission'}
            </button>
          </div>

          {settings && (
            <p className="text-xs text-slate-400">
              Last updated: {formatDate(settings.updatedAt)}
            </p>
          )}
        </form>
      </section>

      {/* Earnings Records */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Earnings Records
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Completed deliveries and their commission breakdown.
              </p>
            </div>

            <span className="text-sm font-semibold text-slate-500">
              {totalRecords} total records
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search rider, order, or store..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <input
              type="date"
              value={fromDate}
              onChange={(event) => {
                setPage(1)
                setFromDate(event.target.value)
              }}
              aria-label="From date"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            />

            <input
              type="date"
              value={toDate}
              onChange={(event) => {
                setPage(1)
                setToDate(event.target.value)
              }}
              aria-label="To date"
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-orange-500"
            />
            <p className="mt-3 text-sm text-slate-500">
              Loading earnings records...
            </p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Wallet size={34} className="mx-auto text-slate-300" />
            <h4 className="mt-4 font-bold text-slate-800">
              No earnings records found
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or date filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-bold">Order / Store</th>
                  <th className="px-5 py-4 font-bold">Rider</th>
                  <th className="px-5 py-4 text-right font-bold">Delivery Fee</th>
                  <th className="px-5 py-4 text-right font-bold">Rider Share</th>
                  <th className="px-5 py-4 text-right font-bold">Platform Share</th>
                  <th className="px-5 py-4 font-bold">Completed At</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((record) => {
                  const riderName =
                    `${record.rider.user.firstName} ${record.rider.user.lastName}`

                  return (
                    <tr key={record.id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">
                          {record.delivery.storeOrder.order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {record.delivery.storeOrder.store.name}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {riderName}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {record.rider.user.phone}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-slate-700">
                        {formatCurrency(record.deliveryFee)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <p className="font-bold text-green-600">
                          {formatCurrency(record.riderAmount)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {record.riderPercentage}%
                        </p>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <p className="font-bold text-orange-600">
                          {formatCurrency(record.platformAmount)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {record.platformPercentage}%
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDate(record.delivery.deliveredAt || record.createdAt)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Page {page} of {totalPages} · {totalRecords} records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
