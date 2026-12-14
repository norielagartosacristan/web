
import { useCallback, useEffect, useState } from 'react'
import {
  Users,
  Store,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  Phone,
  Mail,
  MapPin,
  AlertCircle,
  CalendarDays,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface MerchantApplication {
  id: string
  businessName: string
  businessPhone: string | null
  businessEmail: string | null
  businessAddress: string
  applicationStatus: 'PENDING' | 'APPROVED' | 'REJECTED'
  isVerified: boolean
  createdAt: string
  user: {
    id: string
    firstName: string
    lastName: string
    email: string | null
    phone: string
    status: string
    createdAt: string
  }
}

interface ApplicationsResponse {
  success: boolean
  data: {
    merchants: MerchantApplication[]
  }
}

interface ActionResponse {
  success: boolean
  message: string
  data: {
    merchant: MerchantApplication
  }
}

export default function AdminMerchantsPage() {
  const [applications, setApplications] = useState<MerchantApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
     const response = await apiRequest<ApplicationsResponse>(
        '/admin/merchants',
        {},
        'internal',
      )
      setApplications(response.data.merchants)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load merchant applications.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadApplications()
  }, [loadApplications])

  async function handleApprove(application: MerchantApplication) {
    const confirmed = window.confirm(
      `Approve ${application.businessName} as a MOVO Merchant?`,
    )

    if (!confirmed) return

    setProcessingId(application.id)
    setError('')
    setSuccess('')

    try {
      const response = await apiRequest<ActionResponse>(
        `/admin/merchants/${application.id}/approve`,
        { method: 'PATCH' },
        'internal',
      )

      setApplications((current) =>
        current.filter((item) => item.id !== application.id),
      )

      setSuccess(
        response.message || 'Merchant approved successfully.',
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to approve merchant.',
      )
    } finally {
      setProcessingId(null)
    }
  }

  async function handleReject(application: MerchantApplication) {
    const rejectionReason = window.prompt(
      `Enter the rejection reason for ${application.businessName}:`,
    )

    if (rejectionReason === null) return

    if (!rejectionReason.trim()) {
      setError('A rejection reason is required.')
      return
    }

    setProcessingId(application.id)
    setError('')
    setSuccess('')

    try {
     const response = await apiRequest<ActionResponse>(
        `/admin/merchants/${application.id}/reject`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            rejectionReason: rejectionReason.trim(),
          }),
        },
        'internal',
      )

      setApplications((current) =>
        current.filter((item) => item.id !== application.id),
      )

      setSuccess(
        response.message || 'Merchant application rejected.',
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reject merchant application.',
      )
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#2878E5]">
            MOVO ADMIN
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#102A4C] sm:text-3xl">
            Merchant Applications
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review, approve, or reject customer merchant applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadApplications()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Pending Applications
              </p>
              <p className="mt-2 text-3xl font-bold text-[#102A4C]">
                {applications.length}
              </p>
            </div>

            <div className="rounded-xl bg-orange-50 p-3 text-[#FF9F43]">
              <Clock size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Applications Awaiting Review
              </p>
              <p className="mt-2 text-3xl font-bold text-[#102A4C]">
                {applications.filter(
                  (item) => item.applicationStatus === 'PENDING',
                ).length}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-[#2878E5]">
              <Users size={24} />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          {success}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <RefreshCw
            className="mx-auto animate-spin text-[#2878E5]"
            size={28}
          />
          <p className="mt-3 text-sm text-gray-500">
            Loading merchant applications...
          </p>
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F8FC] text-gray-400">
            <Store size={28} />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-[#102A4C]">
            No Pending Merchant Applications
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            There are currently no merchant applications waiting for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => {
            const owner = application.user
            const processing = processingId === application.id

            return (
              <div
                key={application.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-start">
                  <div className="flex gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FC] text-[#2878E5]">
                      <Store size={24} />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-[#102A4C]">
                        {application.businessName}
                      </h2>

                      <p className="mt-1 text-sm text-gray-500">
                        {owner.firstName} {owner.lastName}
                      </p>

                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                        <Clock size={13} />
                        PENDING REVIEW
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => void handleApprove(application)}
                      disabled={processingId !== null}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {processing ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      {processing ? 'Processing...' : 'Approve'}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleReject(application)}
                      disabled={processingId !== null}
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Reject
                    </button>
                  </div>
                </div>

                <div className="grid gap-6 pt-5 md:grid-cols-2">
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#102A4C]">
                      <Store size={16} className="text-gray-400" />
                      Business Information
                    </h3>

                    <div className="space-y-2.5 text-sm text-gray-600">
                      <p className="flex items-start gap-2">
                        <MapPin size={16} className="mt-0.5 shrink-0 text-gray-400" />
                        {application.businessAddress}
                      </p>

                      <p className="flex items-center gap-2">
                        <Phone size={16} className="text-gray-400" />
                        {application.businessPhone || 'No business phone provided'}
                      </p>

                      <p className="flex items-center gap-2 break-all">
                        <Mail size={16} className="shrink-0 text-gray-400" />
                        {application.businessEmail || 'No business email provided'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#102A4C]">
                      <Users size={16} className="text-gray-400" />
                      Account Owner
                    </h3>

                    <div className="space-y-2.5 text-sm text-gray-600">
                      <p className="font-medium text-[#102A4C]">
                        {owner.firstName} {owner.lastName}
                      </p>

                      <p className="flex items-center gap-2 break-all">
                        <Mail size={16} className="shrink-0 text-gray-400" />
                        {owner.email || 'No email provided'}
                      </p>

                      <p className="flex items-center gap-2">
                        <Phone size={16} className="text-gray-400" />
                        {owner.phone}
                      </p>

                      <p className="flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-green-600" />
                        Account: {owner.status}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-xs text-gray-400">
                  <CalendarDays size={14} />
                  Application submitted:{' '}
                  {new Date(application.createdAt).toLocaleString()}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
