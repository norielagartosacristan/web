
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Loader2,
  Mail,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'
import { useInternalAuth } from '../../../context/internal-auth/InternalAuthContext'

type EmailStatus = 'SENT' | 'FAILED'

interface EmailLog {
  id: string
  recipient: string
  subject: string
  status: EmailStatus
  errorMessage: string | null
  sentAt: string | null
  createdAt: string
  providerAccount: {
    id: string
    name: string
    fromEmail: string
  } | null
}

interface EmailLogsResponse {
  success: boolean
  data: EmailLog[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
}

const PAGE_SIZE = 20

function formatDate(value: string | null) {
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

function getDateRange(date: string, endOfDay = false) {
  if (!date) return ''

  const value = new Date(
    `${date}T${endOfDay ? '23:59:59.999' : '00:00:00'}`,
  )

  return value.toISOString()
}

export default function EmailLogsPage() {
  const { user } = useInternalAuth()

  const isAdmin =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'MOVO_ADMIN'

  const permissions =
    user?.movoEmployeeProfile?.permissions.map(
      (item) => item.permission.key,
    ) ?? []

  const canView =
    isAdmin || permissions.includes('EMAIL_LOGS_VIEW')

  const [logs, setLogs] = useState<EmailLog[]>([])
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
  const [selectedLog, setSelectedLog] = useState<EmailLog | null>(null)

  const queryString = useMemo(() => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(PAGE_SIZE),
    })

    if (search.trim()) params.set('search', search.trim())
    if (status) params.set('status', status)
    if (from) params.set('from', getDateRange(from))
    if (to) params.set('to', getDateRange(to, true))

    return params.toString()
  }, [page, search, status, from, to])

  const loadLogs = useCallback(async () => {
    if (!canView) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await apiRequest<EmailLogsResponse>(
        `/admin/email-settings/logs?${queryString}`,
        {},
        'internal',
      )

      setLogs(response.data)
      setTotal(response.pagination.total)
      setTotalPages(response.pagination.totalPages)
      setHasNextPage(response.pagination.hasNextPage)
      setHasPreviousPage(response.pagination.hasPreviousPage)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load email logs.',
      )
    } finally {
      setLoading(false)
    }
  }, [canView, queryString])

  useEffect(() => {
    void loadLogs()
  }, [loadLogs])

  function resetFilters() {
    setSearch('')
    setStatus('')
    setFrom('')
    setTo('')
    setPage(1)
  }

  function updateFilter(
    setter: (value: string) => void,
    value: string,
  ) {
    setter(value)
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
              You do not have permission to view email logs.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-orange-600">
            MOVO ADMIN
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Email Logs
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor outgoing emails and review delivery errors.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadLogs()}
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total matching logs</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {total.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Mail size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Current page</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {page} <span className="text-base font-medium text-gray-400">/ {totalPages || 1}</span>
              </p>
            </div>
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Clock size={23} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-gray-900">
            Filter email logs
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
              htmlFor="emailLogSearch"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Search recipient or subject
            </label>
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                id="emailLogSearch"
                type="search"
                value={search}
                onChange={(event) =>
                  updateFilter(setSearch, event.target.value)
                }
                placeholder="Search email address or subject..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="emailLogStatus"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email status
            </label>
            <select
              id="emailLogStatus"
              value={status}
              onChange={(event) =>
                updateFilter(setStatus, event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            >
              <option value="">All statuses</option>
              <option value="SENT">Sent</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="emailLogFrom"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              From date
            </label>
            <input
              id="emailLogFrom"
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
              htmlFor="emailLogTo"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              To date
            </label>
            <input
              id="emailLogTo"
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

      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={() => void loadLogs()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Outgoing email activity
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Showing {logs.length} of {total.toLocaleString()} matching records
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-gray-500">
            <Loader2 className="animate-spin" size={22} />
            Loading email logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="rounded-2xl bg-gray-100 p-4 text-gray-400">
              <Mail size={28} />
            </div>
            <h3 className="mt-4 font-semibold text-gray-800">
              No email logs found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-gray-500">
              No records match your current filters. Try changing or clearing your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Recipient / Subject</th>
                    <th className="px-5 py-3 font-semibold">Provider</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Created</th>
                    <th className="px-5 py-3 text-right font-semibold">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="transition hover:bg-gray-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {log.recipient}
                        </p>
                        <p className="mt-1 max-w-md truncate text-xs text-gray-500">
                          {log.subject}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-700">
                          {log.providerAccount?.name || 'Unknown provider'}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {log.providerAccount?.fromEmail || '—'}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {log.status === 'SENT' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                            <CheckCircle2 size={14} />
                            SENT
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                            <XCircle size={14} />
                            FAILED
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-xs text-gray-500">
                        {formatDate(log.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Page {page} of {totalPages || 1} · {total.toLocaleString()} total records
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!hasPreviousPage || loading}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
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

      {selectedLog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedLog(null)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="emailLogDetailsTitle"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="emailLogDetailsTitle"
                  className="font-bold text-gray-900"
                >
                  Email Log Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Review the recorded email activity.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close details"
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Status
                </p>
                <div className="mt-2">
                  {selectedLog.status === 'SENT' ? (
                    <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                      <CheckCircle2 size={16} />
                      Sent
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                      <XCircle size={16} />
                      Failed
                    </span>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Recipient
                  </p>
                  <p className="mt-1 break-all text-sm font-medium text-gray-800">
                    {selectedLog.recipient}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Provider
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {selectedLog.providerAccount?.name || 'Unknown provider'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Sender
                  </p>
                  <p className="mt-1 break-all text-sm text-gray-700">
                    {selectedLog.providerAccount?.fromEmail || '—'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Created
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {formatDate(selectedLog.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Sent at
                  </p>
                  <p className="mt-1 text-sm text-gray-700">
                    {formatDate(selectedLog.sentAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Log ID
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-gray-500">
                    {selectedLog.id}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Subject
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {selectedLog.subject}
                </p>
              </div>

              {selectedLog.status === 'FAILED' && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <div className="flex items-center gap-2 font-semibold text-red-800">
                    <AlertCircle size={17} />
                    Error details
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-red-700">
                    {selectedLog.errorMessage || 'No error details were recorded.'}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-gray-100 px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-lg bg-[#102A4C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#183d68]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
