
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Plus,
  Pencil,
  Loader2,
  RefreshCw,
  X,
  Truck,
  AlertCircle,
  CheckCircle2,
  Package,
  Weight,
  Ruler,
  Boxes,
  Power,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface VehicleType {
  id: string
  name: string
  description: string | null
  defaultWeightKg: number | null
  defaultVolumeM3: number | null
  defaultLoadUnits: number | null
  maxDeliveries: number | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface VehicleTypesResponse {
  success: boolean
  data: {
    vehicleTypes: VehicleType[]
  }
}

interface VehicleTypeResponse {
  success: boolean
  message: string
  data: {
    vehicleType: VehicleType
  }
}

interface VehicleTypeForm {
  name: string
  description: string
  defaultWeightKg: string
  defaultVolumeM3: string
  defaultLoadUnits: string
  maxDeliveries: string
}

const initialForm: VehicleTypeForm = {
  name: '',
  description: '',
  defaultWeightKg: '',
  defaultVolumeM3: '',
  defaultLoadUnits: '',
  maxDeliveries: '',
}

export default function VehicleTypesPage() {
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<VehicleTypeForm>(initialForm)

  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const refreshVehicleTypes = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true)

    try {
      const response = await apiRequest<VehicleTypesResponse>(
        '/admin/fleet/vehicle-types',
      )

      setVehicleTypes(response.data.vehicleTypes || [])
      setError('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Vehicle Types.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void refreshVehicleTypes()
  }, [refreshVehicleTypes])

  function updateField(field: keyof VehicleTypeForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function openCreateModal() {
    setEditingId(null)
    setForm(initialForm)
    setError('')
    setModalOpen(true)
  }

  function openEditModal(vehicleType: VehicleType) {
    setEditingId(vehicleType.id)
    setForm({
      name: vehicleType.name,
      description: vehicleType.description || '',
      defaultWeightKg: vehicleType.defaultWeightKg?.toString() || '',
      defaultVolumeM3: vehicleType.defaultVolumeM3?.toString() || '',
      defaultLoadUnits: vehicleType.defaultLoadUnits?.toString() || '',
      maxDeliveries: vehicleType.maxDeliveries?.toString() || '',
    })
    setError('')
    setModalOpen(true)
  }

  function closeModal() {
    if (saving) return

    setModalOpen(false)
    setEditingId(null)
    setForm(initialForm)
    setError('')
  }

  function numericValue(value: string) {
    return value.trim() === '' ? null : Number(value)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      defaultWeightKg: numericValue(form.defaultWeightKg),
      defaultVolumeM3: numericValue(form.defaultVolumeM3),
      defaultLoadUnits: numericValue(form.defaultLoadUnits),
      maxDeliveries: numericValue(form.maxDeliveries),
    }

    try {
      if (editingId) {
        const response = await apiRequest<VehicleTypeResponse>(
          `/admin/fleet/vehicle-types/${editingId}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
        )

        setSuccess(response.message || 'Vehicle Type updated successfully.')
      } else {
        const response = await apiRequest<VehicleTypeResponse>(
          '/admin/fleet/vehicle-types',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
        )

        setSuccess(response.message || 'Vehicle Type created successfully.')
      }

      setModalOpen(false)
      setEditingId(null)
      setForm(initialForm)

      await refreshVehicleTypes()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save Vehicle Type.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function toggleStatus(vehicleType: VehicleType) {
    const action = vehicleType.isActive ? 'deactivate' : 'activate'

    if (!window.confirm(`Are you sure you want to ${action} ${vehicleType.name}?`)) {
      return
    }

    setTogglingId(vehicleType.id)
    setError('')
    setSuccess('')

    try {
      const response = await apiRequest<VehicleTypeResponse>(
        `/admin/fleet/vehicle-types/${vehicleType.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            isActive: !vehicleType.isActive,
          }),
        },
      )

      setSuccess(
        response.message ||
          `Vehicle Type ${action}d successfully.`,
      )

      await refreshVehicleTypes()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${action} Vehicle Type.`,
      )
    } finally {
      setTogglingId(null)
    }
  }

  function formatCapacity(value: number | null, unit: string) {
    return value === null ? 'Not set' : `${value} ${unit}`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#2878E5]">
            MOVO GO ADMIN
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#102A4C] sm:text-3xl">
            Vehicle Types
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage vehicle categories and their default cargo capacities.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d65c5]"
        >
          <Plus size={19} />
          Add Vehicle Type
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 size={19} className="shrink-0" />
          <p className="flex-1">{success}</p>
          <button
            type="button"
            onClick={() => setSuccess('')}
            aria-label="Dismiss success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {error && !modalOpen && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Records */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102A4C] text-white">
              <Truck size={22} />
            </div>

            <div>
              <h2 className="font-bold text-[#102A4C]">
                Registered Vehicle Types
              </h2>
              <p className="text-xs text-slate-500">
                {vehicleTypes.length} vehicle type(s) registered
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refreshVehicleTypes(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-slate-500">
            <Loader2 size={20} className="animate-spin text-[#2878E5]" />
            Loading Vehicle Types...
          </div>
        ) : vehicleTypes.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Truck size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-[#102A4C]">
              No Vehicle Types yet
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Add your first vehicle type to configure fleet vehicles.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d65c5]"
            >
              <Plus size={17} />
              Add Vehicle Type
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Vehicle Type</th>
                  <th className="px-5 py-4 font-semibold">Weight</th>
                  <th className="px-5 py-4 font-semibold">Volume</th>
                  <th className="px-5 py-4 font-semibold">Load Units</th>
                  <th className="px-5 py-4 font-semibold">Max Deliveries</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {vehicleTypes.map((vehicleType) => (
                  <tr key={vehicleType.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#102A4C]">
                        {vehicleType.name}
                      </p>
                      {vehicleType.description && (
                        <p className="mt-1 max-w-xs truncate text-xs text-slate-400">
                          {vehicleType.description}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatCapacity(vehicleType.defaultWeightKg, 'kg')}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatCapacity(vehicleType.defaultVolumeM3, 'm³')}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {vehicleType.defaultLoadUnits ?? 'Not set'}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {vehicleType.maxDeliveries ?? 'Not set'}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          vehicleType.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {vehicleType.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(vehicleType)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#102A4C] hover:bg-slate-100"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          disabled={togglingId === vehicleType.id}
                          onClick={() => void toggleStatus(vehicleType)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                            vehicleType.isActive
                              ? 'border-orange-200 text-orange-700 hover:bg-orange-50'
                              : 'border-green-200 text-green-700 hover:bg-green-50'
                          }`}
                        >
                          {togglingId === vehicleType.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Power size={14} />
                          )}
                          {vehicleType.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102A4C]/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vehicle-type-modal-title"
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102A4C] text-white">
                  <Truck size={22} />
                </div>

                <div>
                  <h2
                    id="vehicle-type-modal-title"
                    className="font-bold text-[#102A4C]"
                  >
                    {editingId ? 'Edit Vehicle Type' : 'Add Vehicle Type'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Configure vehicle category and default capacity
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="space-y-6 overflow-y-auto p-5 sm:p-6">
                {error && (
                  <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={19} className="shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                <div>
                  <h3 className="mb-4 text-sm font-bold text-[#102A4C]">
                    Basic Information
                  </h3>

                  <div className="space-y-4">
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium text-slate-700">
                        Vehicle Type Name *
                      </span>
                      <input
                        required
                        minLength={2}
                        maxLength={80}
                        value={form.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        placeholder="e.g. Motorcycle, Tricycle, Van"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                      />
                    </label>

                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium text-slate-700">
                        Description
                      </span>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={form.description}
                        onChange={(e) =>
                          updateField('description', e.target.value)
                        }
                        placeholder="Describe this vehicle type (optional)"
                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                      />
                    </label>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <h3 className="mb-1 text-sm font-bold text-[#102A4C]">
                    Default Capacity
                  </h3>
                  <p className="mb-4 text-xs text-slate-500">
                    These defaults can be overridden for individual vehicles.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-1.5 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <Weight size={15} />
                        Weight Capacity (kg)
                      </span>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.defaultWeightKg}
                        onChange={(e) =>
                          updateField('defaultWeightKg', e.target.value)
                        }
                        placeholder="e.g. 20"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                      />
                    </label>

                    <label className="space-y-1.5 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <Ruler size={15} />
                        Volume Capacity (m³)
                      </span>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.defaultVolumeM3}
                        onChange={(e) =>
                          updateField('defaultVolumeM3', e.target.value)
                        }
                        placeholder="e.g. 0.5"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                      />
                    </label>

                    <label className="space-y-1.5 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <Boxes size={15} />
                        Load Capacity Units
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.defaultLoadUnits}
                        onChange={(e) =>
                          updateField('defaultLoadUnits', e.target.value)
                        }
                        placeholder="e.g. 10"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                      />
                    </label>

                    <label className="space-y-1.5 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <Package size={15} />
                        Maximum Deliveries
                      </span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.maxDeliveries}
                        onChange={(e) =>
                          updateField('maxDeliveries', e.target.value)
                        }
                        placeholder="e.g. 5"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                      />
                    </label>
                  </div>

                  <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                    Capacity fields are optional. Leave a field blank if no
                    default limit is configured.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:flex-row sm:px-6">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setForm(initialForm)
                    setError('')
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  Clear Form
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1d65c5] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {editingId ? <Pencil size={17} /> : <Plus size={17} />}
                      {editingId ? 'Save Changes' : 'Create Vehicle Type'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
