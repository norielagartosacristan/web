
import { useEffect, useState } from 'react'
import {
  Search,
  MapPin,
  Truck,
  Clock,
  Save,
  Loader2,
  RefreshCw,
} from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

interface Barangay {
  id: string
  name: string
  isDeliveryAvailable: boolean
  deliveryFee: number | string
  estimatedDeliveryMinutes: number
}

interface Municipality {
  id: string
  name: string
  province: string
  barangays: Barangay[]
}

export default function DeliveryCoveragePage() {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([])
  const [selectedMunicipality, setSelectedMunicipality] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('bayandrop_token')

  async function loadCoverage() {
    try {
      setLoading(true)
      setError('')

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
        throw new Error(result.message || 'Unable to load delivery coverage')
      }

      setMunicipalities(result.data.municipalities)

      if (result.data.municipalities.length > 0) {
        setSelectedMunicipality((current: string) =>
          current || result.data.municipalities[0].id,
        )
      }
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

  function updateBarangay(
    barangayId: string,
    field: keyof Barangay,
    value: boolean | number,
  ) {
    setMunicipalities((current) =>
      current.map((municipality) => ({
        ...municipality,
        barangays: municipality.barangays.map((barangay) =>
          barangay.id === barangayId
            ? { ...barangay, [field]: value }
            : barangay,
        ),
      })),
    )
  }

  async function saveBarangay(barangay: Barangay) {
    try {
      setSavingId(barangay.id)
      setError('')
      setMessage('')

      const response = await fetch(
        `${API_URL}/admin/delivery-coverage/barangays/${barangay.id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isDeliveryAvailable: barangay.isDeliveryAvailable,
            deliveryFee: Number(barangay.deliveryFee),
            estimatedDeliveryMinutes: Number(
              barangay.estimatedDeliveryMinutes,
            ),
          }),
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to save delivery settings')
      }

      setMessage(`${barangay.name} delivery settings saved successfully.`)
      await loadCoverage()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save delivery settings',
      )
    } finally {
      setSavingId(null)
    }
  }

  const activeMunicipality = municipalities.find(
    (municipality) => municipality.id === selectedMunicipality,
  )

  const filteredBarangays =
    activeMunicipality?.barangays.filter((barangay) =>
      barangay.name.toLowerCase().includes(search.toLowerCase()),
    ) || []

  const totalBarangays = activeMunicipality?.barangays.length || 0

  const activeBarangays =
    activeMunicipality?.barangays.filter(
      (barangay) => barangay.isDeliveryAvailable,
    ).length || 0

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-orange-600">
              BAYANDROP ADMIN
            </p>
            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              Delivery Coverage
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage delivery availability, fees, and estimated delivery time.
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
                <p className="text-sm text-gray-500">Municipalities</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {municipalities.length}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <Truck className="mb-3 text-orange-500" size={22} />
                <p className="text-sm text-gray-500">Covered Barangays</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {activeBarangays} / {totalBarangays}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <Clock className="mb-3 text-orange-500" size={22} />
                <p className="text-sm text-gray-500">Not Yet Covered</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {totalBarangays - activeBarangays}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Municipality
                  </label>
                  <select
                    value={selectedMunicipality}
                    onChange={(e) => setSelectedMunicipality(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
                  >
                    {municipalities.map((municipality) => (
                      <option key={municipality.id} value={municipality.id}>
                        {municipality.name}, {municipality.province}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Search Barangay
                  </label>
                  <div className="relative">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      size={18}
                    />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search barangay..."
                      className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              <div className="border-b border-gray-200 px-5 py-4">
                <h2 className="font-semibold text-gray-900">
                  Barangay Delivery Settings
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Configure delivery availability and fees per Barangay.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Barangay</th>
                      <th className="px-5 py-4">Delivery</th>
                      <th className="px-5 py-4">Delivery Fee (₱)</th>
                      <th className="px-5 py-4">Estimated Minutes</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredBarangays.map((barangay) => (
                      <tr key={barangay.id} className="hover:bg-gray-50">
                        <td className="px-5 py-4 font-medium text-gray-900">
                          {barangay.name}
                        </td>

                        <td className="px-5 py-4">
                          <label className="inline-flex cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              checked={barangay.isDeliveryAvailable}
                              onChange={(e) =>
                                updateBarangay(
                                  barangay.id,
                                  'isDeliveryAvailable',
                                  e.target.checked,
                                )
                              }
                              className="h-4 w-4 accent-orange-600"
                            />
                            <span
                              className={
                                barangay.isDeliveryAvailable
                                  ? 'text-green-700'
                                  : 'text-gray-500'
                              }
                            >
                              {barangay.isDeliveryAvailable
                                ? 'Enabled'
                                : 'Disabled'}
                            </span>
                          </label>
                        </td>

                        <td className="px-5 py-4">
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={barangay.deliveryFee}
                            onChange={(e) =>
                              updateBarangay(
                                barangay.id,
                                'deliveryFee',
                                Number(e.target.value),
                              )
                            }
                            className="w-28 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-orange-500"
                          />
                        </td>

                        <td className="px-5 py-4">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={barangay.estimatedDeliveryMinutes}
                            onChange={(e) =>
                              updateBarangay(
                                barangay.id,
                                'estimatedDeliveryMinutes',
                                Number(e.target.value),
                              )
                            }
                            className="w-28 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-orange-500"
                          />
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => void saveBarangay(barangay)}
                            disabled={savingId !== null}
                            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
                          >
                            {savingId === barangay.id ? (
                              <Loader2 className="animate-spin" size={14} />
                            ) : (
                              <Save size={14} />
                            )}
                            Save
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredBarangays.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-12 text-center text-gray-500"
                        >
                          No Barangays found.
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
    </div>
  )
}
