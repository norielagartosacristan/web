
import { useEffect, useState } from 'react'
import {
  Truck,
  Save,
  Loader2,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'
import { useInternalAuth } from '../../../context/internal-auth/InternalAuthContext'

interface DeliverySettingsResponse {
  success: boolean
  data: {
    deliveryFee: number
    updatedAt: string | null
  }
}

interface UpdateDeliverySettingsResponse {
  success: boolean
  message: string
  data: {
    deliveryFee: number
    updatedAt: string
  }
}

export default function DeliverySettingsPage() {
  const { user } = useInternalAuth()

  const isAdmin =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'MOVO_ADMIN'

  const permissions =
    user?.movoEmployeeProfile?.permissions.map(
      (item) => item.permission.key,
    ) ?? []

  const canView =
    isAdmin || permissions.includes('DELIVERY_SETTINGS_VIEW')

  const canManage =
    isAdmin || permissions.includes('DELIVERY_SETTINGS_MANAGE')

  const [deliveryFee, setDeliveryFee] = useState('50')
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!canView) {
      setLoading(false)
      return
    }

    async function loadSettings() {
      try {
        setLoading(true)
        setError('')

        const response =
          await apiRequest<DeliverySettingsResponse>(
            '/admin/delivery-settings',
            {},
            'internal',
          )

        setDeliveryFee(String(response.data.deliveryFee))
        setUpdatedAt(response.data.updatedAt)
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load delivery settings',
        )
      } finally {
        setLoading(false)
      }
    }

    void loadSettings()
  }, [canView])

  async function saveSettings() {
    const fee = Number(deliveryFee)

    if (
      !Number.isFinite(fee) ||
      fee < 0 ||
      !Number.isInteger(fee * 100)
    ) {
      setError(
        'Enter a valid delivery fee with up to 2 decimal places.',
      )
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const response =
        await apiRequest<UpdateDeliverySettingsResponse>(
          '/admin/delivery-settings',
          {
            method: 'PATCH',
            body: JSON.stringify({ deliveryFee: fee }),
          },
          'internal',
        )

      setDeliveryFee(String(response.data.deliveryFee))
      setUpdatedAt(response.data.updatedAt)
      setMessage('Global delivery fee updated successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update delivery fee',
      )
    } finally {
      setSaving(false)
    }
  }

  if (!canView) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3 text-red-700">
          <ShieldCheck size={22} />
          <div>
            <h2 className="font-semibold">Access Restricted</h2>
            <p className="mt-1 text-sm">
              You do not have permission to view delivery settings.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 py-20 text-gray-500">
        <Loader2 className="animate-spin" size={22} />
        Loading delivery settings...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-orange-600">
          MOVO ADMIN
        </p>
        <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
          Delivery Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage the platform-wide delivery fee for all covered areas.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
            <Truck size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Global Delivery Fee
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              One fixed delivery fee applies to every covered municipality
              and barangay. No individual area fees are required.
            </p>
          </div>
        </div>

        <div className="mt-6 max-w-md">
          <label
            htmlFor="globalDeliveryFee"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Delivery Fee (₱)
          </label>

          <input
            id="globalDeliveryFee"
            type="number"
            min="0"
            step="0.01"
            value={deliveryFee}
            disabled={!canManage || saving}
            onChange={(event) =>
              setDeliveryFee(event.target.value)
            }
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-lg font-semibold outline-none focus:border-orange-500 disabled:bg-gray-100 disabled:text-gray-500"
          />

          <p className="mt-2 text-xs text-gray-500">
            This is the single platform-wide delivery fee.
          </p>
        </div>

        {canManage ? (
          <button
            type="button"
            onClick={() => void saveSettings()}
            disabled={saving}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="animate-spin" size={17} />
            ) : (
              <Save size={17} />
            )}
            Save Changes
          </button>
        ) : (
          <div className="mt-5 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
            You have view-only access to delivery settings.
          </div>
        )}

        {updatedAt && (
          <p className="mt-4 text-xs text-gray-400">
            Last updated: {new Date(updatedAt).toLocaleString()}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <div className="flex items-start gap-3 text-blue-800">
          <ShieldCheck size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">
              Global pricing policy
            </p>
            <p className="mt-1 text-sm text-blue-700">
              The configured fee is shared across all delivery areas.
              Existing orders should retain the fee recorded at checkout.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
