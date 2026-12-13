
import { useEffect, useState } from 'react'
import {
  MapPin,
  Truck,
  Store,
  RefreshCw,
  Loader2,
  Save,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

interface Municipality {
  id: string
  psgcCode: string | null
  name: string
  province: string
  activeStoreCount: number
  isDeliveryAvailable: boolean
}

interface CoverageResponse {
  deliveryFee: number
  updatedAt: string | null
  municipalities: Municipality[]
}

export default function DeliveryCoveragePage() {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([])
  const [deliveryFee, setDeliveryFee] = useState('50')
  const [loading, setLoading] = useState(true)
  const [savingFee, setSavingFee] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)

  async function loadCoverage() {
    try {
      setLoading(true)
      setError('')
      setMessage('')

      const token = localStorage.getItem('bayandrop_token')

      const response = await fetch(
        `${API_URL}/admin/delivery-coverage`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to load delivery coverage',
        )
      }

      const data = result.data as CoverageResponse

      setMunicipalities(data.municipalities || [])
      setDeliveryFee(String(data.deliveryFee ?? 50))
      setUpdatedAt(data.updatedAt ?? null)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load delivery coverage',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadCoverage()
  }, [])

  async function saveDeliveryFee() {
    const fee = Number(deliveryFee)

    if (
      !Number.isFinite(fee) ||
      fee < 0 ||
      !Number.isInteger(fee * 100)
    ) {
      setError('Enter a valid delivery fee with up to 2 decimal places.')
      return
    }

    try {
      setSavingFee(true)
      setError('')
      setMessage('')

      const token = localStorage.getItem('bayandrop_token')

      const response = await fetch(
        `${API_URL}/admin/delivery-settings`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            deliveryFee: fee,
          }),
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to update delivery fee',
        )
      }

      setDeliveryFee(String(result.data.deliveryFee))
      setUpdatedAt(result.data.updatedAt)
      setMessage('Fixed delivery fee updated successfully.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update delivery fee',
      )
    } finally {
      setSavingFee(false)
    }
  }

  const coveredMunicipalities = municipalities.filter(
    (municipality) => municipality.isDeliveryAvailable,
  ).length

  const totalActiveStores = municipalities.reduce(
    (total, municipality) =>
      total + municipality.activeStoreCount,
    0,
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-orange-600">
            MOVO GO ADMIN
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Delivery Coverage
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Municipality availability is automatically determined by active stores.
          </p>
        </div>

        <button
          onClick={() => void loadCoverage()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-20 text-gray-500">
          <Loader2 className="animate-spin" size={22} />
          Loading delivery coverage...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <MapPin className="mb-3 text-orange-500" size={22} />
              <p className="text-sm text-gray-500">
                Registered Municipalities
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {municipalities.length}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <Truck className="mb-3 text-orange-500" size={22} />
              <p className="text-sm text-gray-500">
                Covered Municipalities
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {coveredMunicipalities}
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <Store className="mb-3 text-orange-500" size={22} />
              <p className="text-sm text-gray-500">
                Total Active Stores
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {totalActiveStores}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <h2 className="font-semibold text-gray-900">
                  Fixed Delivery Fee
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  One delivery fee per customer checkout, regardless of the number of stores.
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Truck size={17} />
                Global setting
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="w-full sm:max-w-xs">
                <label
                  htmlFor="deliveryFee"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Delivery Fee (₱)
                </label>

                <input
                  id="deliveryFee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={deliveryFee}
                  onChange={(event) =>
                    setDeliveryFee(event.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <button
                onClick={() => void saveDeliveryFee()}
                disabled={savingFee || loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {savingFee ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Save size={16} />
                )}
                Save Delivery Fee
              </button>
            </div>

            {updatedAt && (
              <p className="mt-3 text-xs text-gray-400">
                Last updated: {new Date(updatedAt).toLocaleString()}
              </p>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-200 px-5 py-4">
              <h2 className="font-semibold text-gray-900">
                Municipality Coverage Overview
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Coverage activates automatically when at least one approved active store is assigned to a municipality.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Municipality</th>
                    <th className="px-5 py-4">Province</th>
                    <th className="px-5 py-4">Active Stores</th>
                    <th className="px-5 py-4">Delivery Coverage</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {municipalities.map((municipality) => (
                    <tr
                      key={municipality.id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {municipality.name}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {municipality.province}
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-gray-900">
                          {municipality.activeStoreCount}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {municipality.isDeliveryAvailable ? (
                          <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                            <CheckCircle2 size={14} />
                            Available
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
                            <XCircle size={14} />
                            Unavailable
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}

                  {municipalities.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-5 py-12 text-center text-gray-500"
                      >
                        No municipalities registered yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
