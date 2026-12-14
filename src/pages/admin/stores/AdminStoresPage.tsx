
import { useCallback, useEffect, useState } from 'react'
import {
  Store,
  RefreshCw,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Mail,
  User,
  Building2,
  AlertCircle,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface StoreApplication {
  id: string
  name: string
  description: string | null
  phone: string | null
  address: string | null
  createdAt: string
  merchant: {
    id: string
    businessName: string
    isVerified: boolean
    user: {
      firstName: string
      lastName: string
      email: string | null
      phone: string
    }
  }
}

interface StoresResponse {
  success: boolean
  data: {
    stores: StoreApplication[]
  }
}

interface ApproveResponse {
  success: boolean
  message: string
  data: {
    store: StoreApplication
  }
}

export default function AdminStoresPage() {
  const [stores, setStores] = useState<StoreApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadApplications = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await apiRequest<StoresResponse>(
        '/admin/stores',
        {},
        'internal',
      )
      setStores(response.data.stores)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load store applications.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadApplications()
  }, [loadApplications])

  async function handleApprove(store: StoreApplication) {
    if (!store.merchant.isVerified) {
      setError('This merchant account has not been verified yet.')
      return
    }

    const confirmed = window.confirm(
      `Approve "${store.name}"? This will activate the store.`,
    )

    if (!confirmed) return

    setApprovingId(store.id)
    setError('')
    setSuccess('')

    try {
     const response = await apiRequest<ApproveResponse>(
        `/admin/stores/${store.id}/approve`,
        { method: 'PATCH' },
        'internal',
      )

      setStores((current) =>
        current.filter((item) => item.id !== store.id),
      )
      setSuccess(response.message || 'Store approved successfully.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to approve store.',
      )
    } finally {
      setApprovingId(null)
    }
  }

    return (
        <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold tracking-wider text-orange-600">
              MOVO ADMIN
            </p>
            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              Store Applications
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Review and approve merchant store applications.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadApplications()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending Applications</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {stores.length}
                </p>
              </div>
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Clock size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
               <p className="text-sm text-gray-500">Verified Owners in Queue</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {stores.filter((store) => store.merchant.isVerified).length}
                </p>
              </div>
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <CheckCircle2 size={24} />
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
            <RefreshCw className="mx-auto animate-spin text-orange-500" size={28} />
            <p className="mt-3 text-sm text-gray-500">
              Loading store applications...
            </p>
          </div>
        ) : stores.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <Store size={28} />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-gray-900">
              No Pending Applications
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              There are currently no store applications waiting for approval.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {stores.map((store) => {
              const merchant = store.merchant
              const owner = merchant.user

              return (
                <div
                  key={store.id}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-start">
                    <div className="flex gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                        <Store size={24} />
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-gray-900">
                          {store.name}
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                          {merchant.businessName}
                        </p>
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                          <Clock size={13} />
                          PENDING APPROVAL
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleApprove(store)}
                      disabled={
                        approvingId !== null || !merchant.isVerified
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                      title={
                        !merchant.isVerified
                          ? 'Merchant verification is required first'
                          : 'Approve this store'
                      }
                    >
                      {approvingId === store.id ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      {approvingId === store.id ? 'Approving...' : 'Approve Store'}
                    </button>
                  </div>

                  <div className="grid gap-5 pt-5 md:grid-cols-2">
                    <div>
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                        <Building2 size={16} className="text-gray-400" />
                        Store Information
                      </h3>

                      <div className="space-y-2.5 text-sm text-gray-600">
                        {store.description && <p>{store.description}</p>}

                        <p className="flex items-start gap-2">
                          <MapPin size={16} className="mt-0.5 shrink-0 text-gray-400" />
                          {store.address || 'No store address provided'}
                        </p>

                        <p className="flex items-center gap-2">
                          <Phone size={16} className="text-gray-400" />
                          {store.phone || 'No store phone provided'}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-900">
                        <User size={16} className="text-gray-400" />
                        Merchant / Owner
                      </h3>

                      <div className="space-y-2.5 text-sm text-gray-600">
                        <p className="font-medium text-gray-900">
                          {owner.firstName} {owner.lastName}
                        </p>

                        <p className="flex items-center gap-2">
                          <Mail size={16} className="text-gray-400" />
                          {owner.email || 'No email provided'}
                        </p>

                        <p className="flex items-center gap-2">
                          <Phone size={16} className="text-gray-400" />
                          {owner.phone}
                        </p>

                        <p className="flex items-center gap-2">
                          <CheckCircle2
                            size={16}
                            className={
                              merchant.isVerified
                                ? 'text-green-600'
                                : 'text-orange-500'
                            }
                          />
                          Merchant:{' '}
                          {merchant.isVerified ? 'Verified' : 'Not verified'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-400">
                    Application submitted:{' '}
                    {new Date(store.createdAt).toLocaleString()}
                  </div>

                  {!merchant.isVerified && (
                    <p className="mt-3 rounded-lg bg-orange-50 p-3 text-xs text-orange-700">
                      This store cannot be approved until its merchant account
                      has been verified.
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
  )
}
