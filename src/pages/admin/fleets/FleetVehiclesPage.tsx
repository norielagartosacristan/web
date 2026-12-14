
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  RefreshCw,
  Truck,
  Pencil,
  Power,
  Users,
  X,
  UserPlus,
  UserMinus,
  Search,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

interface VehicleType {
  id: string
  name: string
  description?: string | null
  defaultWeightKg?: number | null
  defaultVolumeM3?: number | null
  defaultLoadUnits?: number | null
  maxDeliveries?: number | null
  isActive: boolean
}

interface Fleet {
  id: string
  name: string
  isActive: boolean
  fleetOwnerProfile?: {
    user?: {
      firstName: string
      lastName: string
    }
  } | null
}

interface Rider {
  id: string
  vehicleType?: string | null
  plateNumber?: string | null
  isAvailable: boolean
  isOnline: boolean
  user: {
    firstName: string
    lastName: string
    phone?: string | null
    status: string
  }
}

interface VehicleOperator {
  id: string
  riderProfileId: string
  isActive: boolean
  revokedAt?: string | null
  riderProfile: {
    id: string
    user: {
      firstName: string
      lastName: string
      phone?: string | null
      status: string
    }
  }
}

interface Vehicle {
  id: string
  fleetId: string
  vehicleTypeId: string
  name?: string | null
  plateNumber: string
  description?: string | null
  weightCapacityKg?: number | null
  volumeCapacityM3?: number | null
  loadCapacityUnits?: number | null
  maxDeliveries?: number | null
  isActive: boolean
  createdAt: string
  fleet: Fleet
  vehicleType: VehicleType
  operators: VehicleOperator[]
  _count?: {
    deliveryBatches: number
  }
}

interface VehicleForm {
  fleetId: string
  vehicleTypeId: string
  name: string
  plateNumber: string
  description: string
  weightCapacityKg: string
  volumeCapacityM3: string
  loadCapacityUnits: string
  maxDeliveries: string
}

const emptyForm: VehicleForm = {
  fleetId: '',
  vehicleTypeId: '',
  name: '',
  plateNumber: '',
  description: '',
  weightCapacityKg: '',
  volumeCapacityM3: '',
  loadCapacityUnits: '',
  maxDeliveries: '',
}

function numberOrNull(value: string) {
  if (!value.trim()) return null
  return Number(value)
}

function capacityValue(
  value: number | null | undefined,
  fallback: number | null | undefined,
) {
  return value ?? fallback ?? null
}

export default function FleetVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [fleets, setFleets] = useState<Fleet[]>([])
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([])
  const [riders, setRiders] = useState<Rider[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [form, setForm] = useState<VehicleForm>(emptyForm)

  const [operatorVehicle, setOperatorVehicle] = useState<Vehicle | null>(null)
  const [selectedRiderId, setSelectedRiderId] = useState('')
  const [operatorSaving, setOperatorSaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
    const [vehicleResult, fleetResult, typeResult, riderResult] =
  await Promise.all([
    apiRequest<ApiResponse<{ vehicles: Vehicle[] }>>(
      '/admin/fleet/vehicles',
      {},
      'internal',
    ),
    apiRequest<ApiResponse<{ fleets: Fleet[] }>>(
      '/admin/fleet/fleets',
      {},
      'internal',
    ),
    apiRequest<ApiResponse<{ vehicleTypes: VehicleType[] }>>(
      '/admin/fleet/vehicle-types',
      {},
      'internal',
    ),
    apiRequest<ApiResponse<{ riders: Rider[] }>>(
      '/admin/riders',
      {},
      'internal',
    ),
  ])

      setVehicles(vehicleResult.data.vehicles || [])
      setFleets(fleetResult.data.fleets || [])
      setVehicleTypes(typeResult.data.vehicleTypes || [])
      setRiders(riderResult.data.riders || [])
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load fleet vehicles.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  function openCreateModal() {
    setEditingVehicle(null)
    setForm({
      ...emptyForm,
      fleetId: fleets.find((fleet) => fleet.isActive)?.id || '',
      vehicleTypeId:
        vehicleTypes.find((type) => type.isActive)?.id || '',
    })
    setError('')
    setModalOpen(true)
  }

  function openEditModal(vehicle: Vehicle) {
    setEditingVehicle(vehicle)
    setForm({
      fleetId: vehicle.fleetId,
      vehicleTypeId: vehicle.vehicleTypeId,
      name: vehicle.name || '',
      plateNumber: vehicle.plateNumber,
      description: vehicle.description || '',
      weightCapacityKg: vehicle.weightCapacityKg?.toString() || '',
      volumeCapacityM3: vehicle.volumeCapacityM3?.toString() || '',
      loadCapacityUnits: vehicle.loadCapacityUnits?.toString() || '',
      maxDeliveries: vehicle.maxDeliveries?.toString() || '',
    })
    setError('')
    setModalOpen(true)
  }

  function updateForm<K extends keyof VehicleForm>(
    key: K,
    value: VehicleForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.plateNumber.trim()) {
      setError('Plate Number is required.')
      return
    }

    if (!form.vehicleTypeId) {
      setError('Please select a Vehicle Type.')
      return
    }

    if (!editingVehicle && !form.fleetId) {
      setError('Please select a Fleet.')
      return
    }

    const payload = {
      ...(editingVehicle ? {} : { fleetId: form.fleetId }),
      vehicleTypeId: form.vehicleTypeId,
      name: form.name.trim() || undefined,
      plateNumber: form.plateNumber.trim().toUpperCase(),
      description: form.description.trim() || undefined,
      weightCapacityKg: numberOrNull(form.weightCapacityKg),
      volumeCapacityM3: numberOrNull(form.volumeCapacityM3),
      loadCapacityUnits: numberOrNull(form.loadCapacityUnits),
      maxDeliveries: numberOrNull(form.maxDeliveries),
    }

    setSaving(true)

    try {
      if (editingVehicle) {
        await apiRequest<ApiResponse<{ vehicle: Vehicle }>>(
          `/admin/fleet/vehicles/${editingVehicle.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
        )
        setSuccess('Vehicle updated successfully.')
      } else {
        await apiRequest<ApiResponse<{ vehicle: Vehicle }>>(
          '/admin/fleet/vehicles',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
        )
        setSuccess('Vehicle registered successfully.')
      }

      setModalOpen(false)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save vehicle.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function toggleVehicle(vehicle: Vehicle) {
    const action = vehicle.isActive ? 'deactivate' : 'activate'

    if (
      !window.confirm(
        `Are you sure you want to ${action} vehicle ${vehicle.plateNumber}?`,
      )
    ) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await apiRequest<ApiResponse<{ vehicle: Vehicle }>>(
        `/admin/fleet/vehicles/${vehicle.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ isActive: !vehicle.isActive }),
        },
      )

      setSuccess(`Vehicle ${action}d successfully.`)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update vehicle.',
      )
    }
  }

  async function authorizeOperator() {
    if (!operatorVehicle || !selectedRiderId) return

    setOperatorSaving(true)
    setError('')
    setSuccess('')

    try {
      await apiRequest<ApiResponse<{ operator: VehicleOperator }>>(
        `/admin/fleet/vehicles/${operatorVehicle.id}/operators`,
        {
          method: 'POST',
          body: JSON.stringify({ riderProfileId: selectedRiderId }),
        },
      )

      setSuccess('Rider authorized for this vehicle.')
      setSelectedRiderId('')
      await loadData()

      setOperatorVehicle((current) =>
        current
          ? vehicles.find((vehicle) => vehicle.id === current.id) || current
          : null,
      )
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to authorize Rider.',
      )
    } finally {
      setOperatorSaving(false)
    }
  }

  async function revokeOperator(
    vehicle: Vehicle,
    riderProfileId: string,
    riderName: string,
  ) {
    if (
      !window.confirm(
        `Revoke ${riderName}'s authorization for ${vehicle.plateNumber}?`,
      )
    ) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await apiRequest<ApiResponse<{ operator: VehicleOperator }>>(
        `/admin/fleet/vehicles/${vehicle.id}/operators/${riderProfileId}`,
        { method: 'DELETE' },
      )

      setSuccess('Rider authorization revoked.')
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to revoke Rider.',
      )
    }
  }

  const activeVehicleTypes = vehicleTypes.filter((type) => type.isActive)
  const activeFleets = fleets.filter((fleet) => fleet.isActive)

  const filteredVehicles = vehicles.filter((vehicle) => {
    const term = search.toLowerCase()

    return (
      vehicle.plateNumber.toLowerCase().includes(term) ||
      (vehicle.name || '').toLowerCase().includes(term) ||
      vehicle.fleet.name.toLowerCase().includes(term) ||
      vehicle.vehicleType.name.toLowerCase().includes(term)
    )
  })

  const selectedType = vehicleTypes.find(
    (type) => type.id === form.vehicleTypeId,
  )

  const availableRiders = riders.filter(
    (rider) =>
      rider.user.status === 'ACTIVE' &&
      !operatorVehicle?.operators.some(
        (operator) =>
          operator.riderProfileId === rider.id &&
          operator.isActive &&
          !operator.revokedAt,
      ),
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-[#102A4C] p-2.5 text-white">
              <Truck size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#102A4C]">
                Fleet Vehicles
              </h2>
              <p className="text-sm text-slate-500">
                Register and manage fleet vehicles and Rider operators.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            disabled={!activeFleets.length || !activeVehicleTypes.length}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102A4C] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#1b426f] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />
            Register Vehicle
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess('')}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Vehicles</p>
          <p className="mt-2 text-3xl font-bold text-[#102A4C]">
            {vehicles.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active Vehicles</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {vehicles.filter((vehicle) => vehicle.isActive).length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Inactive Vehicles</p>
          <p className="mt-2 text-3xl font-bold text-slate-500">
            {vehicles.filter((vehicle) => !vehicle.isActive).length}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search plate number, fleet, vehicle type..."
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
        />
      </div>

      {/* Vehicle Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-bold text-[#102A4C]">Registered Vehicles</h3>
          <p className="mt-1 text-xs text-slate-500">
            {filteredVehicles.length} vehicle(s) found
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading vehicles...
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="p-12 text-center">
            <Truck className="mx-auto mb-3 text-slate-300" size={35} />
            <p className="font-semibold text-slate-600">
              No vehicles found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Register your first fleet vehicle to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Vehicle</th>
                  <th className="px-5 py-4">Fleet</th>
                  <th className="px-5 py-4">Capacity</th>
                  <th className="px-5 py-4">Operators</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVehicles.map((vehicle) => {
                  const operators = vehicle.operators.filter(
                    (operator) =>
                      operator.isActive && !operator.revokedAt,
                  )

                  return (
                    <tr key={vehicle.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#102A4C]">
                          {vehicle.plateNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {vehicle.name || vehicle.vehicleType.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {vehicle.vehicleType.name}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-700">
                          {vehicle.fleet.name}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-xs text-slate-600">
                        <p>
                          Weight:{' '}
                          {capacityValue(
                            vehicle.weightCapacityKg,
                            vehicle.vehicleType.defaultWeightKg,
                          ) ?? '—'}{' '}
                          kg
                        </p>
                        <p className="mt-1">
                          Volume:{' '}
                          {capacityValue(
                            vehicle.volumeCapacityM3,
                            vehicle.vehicleType.defaultVolumeM3,
                          ) ?? '—'}{' '}
                          m³
                        </p>
                        <p className="mt-1">
                          Max deliveries:{' '}
                          {capacityValue(
                            vehicle.maxDeliveries,
                            vehicle.vehicleType.maxDeliveries,
                          ) ?? '—'}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {operators.length ? (
                          <div className="space-y-1">
                            {operators.map((operator) => (
                              <p
                                key={operator.id}
                                className="text-xs font-medium text-slate-700"
                              >
                                {operator.riderProfile.user.firstName}{' '}
                                {operator.riderProfile.user.lastName}
                              </p>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            No operator
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            vehicle.isActive
                              ? 'bg-green-50 text-green-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {vehicle.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setOperatorVehicle(vehicle)
                              setSelectedRiderId('')
                            }}
                            title="Manage Rider operators"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-[#2878E5] hover:text-[#2878E5]"
                          >
                            <Users size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(vehicle)}
                            title="Edit vehicle"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-[#2878E5] hover:text-[#2878E5]"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleVehicle(vehicle)}
                            title={vehicle.isActive ? 'Deactivate' : 'Activate'}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-orange-300 hover:text-orange-600"
                          >
                            <Power size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="font-bold text-[#102A4C]">
                  {editingVehicle ? 'Edit Vehicle' : 'Register Fleet Vehicle'}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the vehicle registration and capacity details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {!editingVehicle && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Fleet <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={form.fleetId}
                    onChange={(event) =>
                      updateForm('fleetId', event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                  >
                    <option value="">Select Fleet</option>
                    {activeFleets.map((fleet) => (
                      <option key={fleet.id} value={fleet.id}>
                        {fleet.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Vehicle Type <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={form.vehicleTypeId}
                  onChange={(event) =>
                    updateForm('vehicleTypeId', event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                >
                  <option value="">Select Vehicle Type</option>
                  {activeVehicleTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Plate Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    maxLength={30}
                    value={form.plateNumber}
                    onChange={(event) =>
                      updateForm('plateNumber', event.target.value.toUpperCase())
                    }
                    placeholder="ABC-1234"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm uppercase outline-none focus:border-[#2878E5]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Vehicle Name
                  </label>
                  <input
                    maxLength={100}
                    value={form.name}
                    onChange={(event) =>
                      updateForm('name', event.target.value)
                    }
                    placeholder="e.g. Delivery Motorcycle 01"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={form.description}
                  onChange={(event) =>
                    updateForm('description', event.target.value)
                  }
                  placeholder="Optional vehicle details"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                />
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h4 className="font-bold text-[#102A4C]">
                  Capacity Overrides
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Leave blank to use the selected Vehicle Type defaults.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Weight Capacity (kg)
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={form.weightCapacityKg}
                    onChange={(event) =>
                      updateForm('weightCapacityKg', event.target.value)
                    }
                    placeholder={String(selectedType?.defaultWeightKg ?? 'Default')}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Volume Capacity (m³)
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={form.volumeCapacityM3}
                    onChange={(event) =>
                      updateForm('volumeCapacityM3', event.target.value)
                    }
                    placeholder={String(selectedType?.defaultVolumeM3 ?? 'Default')}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Load Capacity Units
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.loadCapacityUnits}
                    onChange={(event) =>
                      updateForm('loadCapacityUnits', event.target.value)
                    }
                    placeholder={String(selectedType?.defaultLoadUnits ?? 'Default')}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Maximum Deliveries
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.maxDeliveries}
                    onChange={(event) =>
                      updateForm('maxDeliveries', event.target.value)
                    }
                    placeholder={String(selectedType?.maxDeliveries ?? 'Default')}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#102A4C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1b426f] disabled:opacity-50"
                >
                  {saving
                    ? 'Saving...'
                    : editingVehicle
                      ? 'Save Changes'
                      : 'Register Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rider Operator Modal */}
      {operatorVehicle && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="font-bold text-[#102A4C]">
                  Rider Operators
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {operatorVehicle.plateNumber} · {operatorVehicle.fleet.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOperatorVehicle(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  Authorized Operators
                </h4>

                {operatorVehicle.operators.filter(
                  (operator) => operator.isActive && !operator.revokedAt,
                ).length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    No Rider operators authorized for this vehicle.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {operatorVehicle.operators
                      .filter(
                        (operator) =>
                          operator.isActive && !operator.revokedAt,
                      )
                      .map((operator) => {
                        const rider = operator.riderProfile
                        const fullName = `${rider.user.firstName} ${rider.user.lastName}`

                        return (
                          <div
                            key={operator.id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                          >
                            <div>
                              <p className="text-sm font-semibold text-slate-700">
                                {fullName}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {rider.user.phone || 'No phone number'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                void revokeOperator(
                                  operatorVehicle,
                                  rider.id,
                                  fullName,
                                )
                              }
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              <UserMinus size={14} />
                              Revoke
                            </button>
                          </div>
                        )
                      })}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h4 className="mb-3 text-sm font-bold text-slate-700">
                  Authorize a Rider
                </h4>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    value={selectedRiderId}
                    onChange={(event) =>
                      setSelectedRiderId(event.target.value)
                    }
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#2878E5]"
                  >
                    <option value="">Select active Rider</option>
                    {availableRiders.map((rider) => (
                      <option key={rider.id} value={rider.id}>
                        {rider.user.firstName} {rider.user.lastName}
                        {rider.user.phone ? ` · ${rider.user.phone}` : ''}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => void authorizeOperator()}
                    disabled={!selectedRiderId || operatorSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <UserPlus size={16} />
                    {operatorSaving ? 'Saving...' : 'Authorize'}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Only active Rider accounts are listed. The backend will
                  validate the authorization before saving.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
