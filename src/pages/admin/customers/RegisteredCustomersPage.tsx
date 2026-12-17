
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
  XCircle,
} from 'lucide-react'

import { apiRequest } from '../../../services/api'
import { useInternalAuth } from '../../../context/internal-auth/InternalAuthContext'

type CustomerStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'

interface CustomerAddress {
  id: string
  label: string
  type: string
  recipientName: string
  recipientPhone: string
  streetAddress: string
  landmark: string | null
  isDefault: boolean
  barangay: {
    name: string
    municipality: {
      name: string
      province: string
    }
  }
}

interface Customer {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string
  status: CustomerStatus
  createdAt: string
  addresses: CustomerAddress[]
  _count: {
    orders: number
    addresses: number
  }
}

interface CustomersResponse {
  success: boolean
  data: Customer[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
  statistics: {
    totalCustomers: number
    activeCustomers: number
    inactiveCustomers: number
    suspendedCustomers: number
  }
}

const PAGE_SIZE = 20

function formatDate(value: string | null | undefined) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getStatusStyle(status: CustomerStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'bg-green-50 text-green-700'

    case 'INACTIVE':
      return 'bg-gray-100 text-gray-600'

    case 'SUSPENDED':
      return 'bg-red-50 text-red-700'

    default:
      return 'bg-gray-100 text-gray-600'
  }
}

function getStatusIcon(status: CustomerStatus) {
  switch (status) {
    case 'ACTIVE':
      return <CheckCircle2 size={14} />

    case 'INACTIVE':
      return <Clock size={14} />

    case 'SUSPENDED':
      return <XCircle size={14} />
  }
}

function getCustomerArea(customer: Customer) {
  const address = customer.addresses[0]

  if (!address) return 'No delivery address'

  return [
    address.barangay?.name,
    address.barangay?.municipality?.name,
    address.barangay?.municipality?.province,
  ]
    .filter(Boolean)
    .join(', ')
}

export default function RegisteredCustomersPage() {
  const { user } = useInternalAuth()

  const isAdmin =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'MOVO_ADMIN'

  const permissions =
    user?.movoEmployeeProfile?.permissions.map(
      (item) => item.permission.key,
    ) ?? []

  const canView =
    isAdmin || permissions.includes('CUSTOMERS_VIEW')

  const [customers, setCustomers] = useState<Customer[]>([])

  const [statistics, setStatistics] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    inactiveCustomers: 0,
    suspendedCustomers: 0,
  })

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [hasPreviousPage, setHasPreviousPage] = useState(false)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const queryString = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
    })

    if (search.trim()) {
      params.set('search', search.trim())
    }

    if (status) {
      params.set('status', status)
    }

    if (from) {
      params.set('from', from)
    }

    if (to) {
      params.set('to', to)
    }

    return params.toString()
  }, [page, search, status, from, to])

  const loadCustomers = useCallback(async () => {
    if (!canView) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await apiRequest<CustomersResponse>(
        `/admin/customers?${queryString}`,
        {},
        'internal',
      )

      setCustomers(response.data)

      setTotal(response.pagination.total)
      setTotalPages(response.pagination.totalPages)
      setHasNextPage(response.pagination.hasNextPage)
      setHasPreviousPage(response.pagination.hasPreviousPage)

      setStatistics(response.statistics)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load registered customers.',
      )
    } finally {
      setLoading(false)
    }
  }, [canView, queryString])

  useEffect(() => {
    void loadCustomers()
  }, [loadCustomers])

  function updateFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    setter(value)
    setPage(1)
  }

  function resetFilters() {
    setSearch('')
    setStatus('')
    setFrom('')
    setTo('')
    setPage(1)
  }

  if (!canView) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3 text-red-700">
          <AlertCircle size={22} />
          <div>
            <h2 className="font-semibold">Access Restricted</h2>
            <p className="mt-1 text-sm">
              You do not have permission to view registered customers.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-orange-600">
            MOVO ADMIN
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Registered Customers
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View customer accounts and their registration information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadCustomers()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Customers</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {statistics.totalCustomers.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Customers</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {statistics.activeCustomers.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Inactive Customers</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {statistics.inactiveCustomers.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl bg-gray-100 p-3 text-gray-600">
              <Clock size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Suspended Customers</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {statistics.suspendedCustomers.toLocaleString()}
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <ShieldAlert size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-gray-900">
            Filter customers
          </h2>

          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-medium text-orange-600 hover:text-orange-700"
          >
            Clear filters
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="customerSearch"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Search customer
            </label>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="customerSearch"
                type="search"
                value={search}
                onChange={(event) =>
                  updateFilter(setSearch, event.target.value)
                }
                placeholder="Search name, email, or phone..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="customerStatus"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Account status
            </label>

            <select
              id="customerStatus"
              value={status}
              onChange={(event) =>
                updateFilter(setStatus, event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="customerFrom"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Registered from
            </label>

            <input
              id="customerFrom"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) =>
                updateFilter(setFrom, event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label
              htmlFor="customerTo"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Registered to
            </label>

            <input
              id="customerTo"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) =>
                updateFilter(setTo, event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div className="flex-1">{error}</div>

          <button
            type="button"
            onClick={() => void loadCustomers()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Customer Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Customer Directory
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Showing {customers.length} of {total.toLocaleString()} matching customers
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-gray-500">
            <Loader2 className="animate-spin" size={22} />
            Loading registered customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="rounded-2xl bg-gray-100 p-4 text-gray-400">
              <Users size={28} />
            </div>

            <h3 className="mt-4 font-semibold text-gray-800">
              No customers found
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500">
              No customer records match your current filters. Try changing or clearing your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Contact</th>
                    <th className="px-5 py-3 font-semibold">Delivery Area</th>
                    <th className="px-5 py-3 font-semibold">Orders</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Registered</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {customers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {customer.firstName} {customer.lastName}
                        </p>

                        <p className="mt-1 font-mono text-[11px] text-gray-400">
                          {customer.id}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {customer.phone}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {customer.email || 'No email address'}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-[260px] items-start gap-2">
                          <MapPin
                            size={15}
                            className="mt-0.5 shrink-0 text-gray-400"
                          />

                          <span className="text-xs leading-5 text-gray-600">
                            {getCustomerArea(customer)}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">
                          {customer._count.orders.toLocaleString()}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {customer._count.addresses} address(es)
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(customer.status)}`}
                        >
                          {getStatusIcon(customer.status)}
                          {customer.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-gray-500">
                        {formatDate(customer.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Page {page} of {totalPages || 1} · {total.toLocaleString()} total records
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!hasPreviousPage || loading}
                  onClick={() =>
                    setPage((current) => Math.max(1, current - 1))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!hasNextPage || loading}
                  onClick={() => setPage((current) => current + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

