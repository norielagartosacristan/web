
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  RefreshCw,
  Truck,
  Play,
  XCircle,
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
  Package,
  Search,
  Loader2,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

type BatchStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

interface FleetBatch {
  id: string
  status: BatchStatus
  notes: string | null
  createdAt: string
  startedAt: string | null
  cancelledAt: string | null
  vehicle: {
    id: string
    plateNumber: string
    vehicleType: { name: string }
    fleet: { name: string }
  }
  operator: {
    user: {
      firstName: string
      lastName: string
      phone: string
    }
  }
  items: Array<{
    id: string
    removedAt: string | null
    delivery: {
      id: string
      status: string
      storeOrder: {
        store: { name: string }
      }
    }
  }>
}

interface FleetVehicle {
  id: string
  plateNumber: string
  name?: string | null
  isActive: boolean
  fleet: { name: string; isActive?: boolean }
  vehicleType: { name: string; isActive?: boolean }
  operators: Array<{
    riderProfileId?: string
    isActive?: boolean
    revokedAt?: string | null
    riderProfile?: {
      id: string
      user: {
        firstName: string
        lastName: string
        phone: string
        status?: string
      }
    }
  }>
}

interface Rider {
  id: string
  isOnline: boolean
  isAvailable: boolean
  user: {
    firstName: string
    lastName: string
    phone: string
    status: string
    role?: string
  }
}

interface ReadyDelivery {
  id: string
  status: string
  storeOrder: {
    store: { id: string; name: string }
    order: {
      orderNumber: string
      customer: {
        firstName: string
        lastName: string
        phone: string
      }
      address?: {
        barangay?: {
          name?: string
          municipality?: { name?: string }
        }
      }
    }
  }
}

interface ListResponse<T> {
  success: boolean
  message?: string
  data: T
}

export default function FleetBatchesPage() {
  const [batches, setBatches] = useState<FleetBatch[]>([])
  const [vehicles, setVehicles] = useState<FleetVehicle[]>([])
  const [riders, setRiders] = useState<Rider[]>([])
  const [deliveries, setDeliveries] = useState<ReadyDelivery[]>([])

  const [loading, setLoading] = useState(true)
  const [loadingForm, setLoadingForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [processingId, setProcessingId] = useState('')

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [vehicleId, setVehicleId] = useState('')
  const [operatorId, setOperatorId] = useState('')
  const [selectedDeliveryIds, setSelectedDeliveryIds] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [deliverySearch, setDeliverySearch] = useState('')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadBatches = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
    const response = await apiRequest<ListResponse<FleetBatch[]>>(
      '/admin/fleet-batches',
      {},
      'internal',
    )
      setBatches(response.data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Fleet Batches.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadBatches()
  }, [loadBatches])

  const activeVehicles = useMemo(
    () =>
      vehicles.filter(
        (vehicle) =>
          vehicle.isActive &&
          vehicle.fleet.isActive !== false &&
          vehicle.vehicleType.isActive !== false,
      ),
    [vehicles],
  )

  const selectedVehicle = activeVehicles.find(
    (vehicle) => vehicle.id === vehicleId,
  )

  const authorizedRiders = useMemo(() => {
    if (!selectedVehicle) return []

    return selectedVehicle.operators
      .filter((operator) => operator.isActive !== false && !operator.revokedAt)
      .map((operator) => {
        const riderId = operator.riderProfile?.id ?? operator.riderProfileId
        const rider = riders.find((item) => item.id === riderId)

        if (!rider || !rider.isOnline || !rider.isAvailable) return null
        if (rider.user.status !== 'ACTIVE') return null

        return rider
      })
      .filter((rider): rider is Rider => rider !== null)
  }, [selectedVehicle, riders])

  const filteredDeliveries = useMemo(() => {
    const query = deliverySearch.trim().toLowerCase()

    if (!query) return deliveries

    return deliveries.filter((delivery) => {
      const orderNumber = delivery.storeOrder.order.orderNumber.toLowerCase()
      const storeName = delivery.storeOrder.store.name.toLowerCase()
      const customer = [
        delivery.storeOrder.order.customer.firstName,
        delivery.storeOrder.order.customer.lastName,
      ].join(' ').toLowerCase()

      return (
        orderNumber.includes(query) ||
        storeName.includes(query) ||
        customer.includes(query)
      )
    })
  }, [deliveries, deliverySearch])

  
async function openCreateModal() {
  setShowCreateModal(true)
  setLoadingForm(true)
  setError('')
  setSuccess('')
  setVehicleId('')
  setOperatorId('')
  setSelectedDeliveryIds([])
  setNotes('')
  setDeliverySearch('')

  try {
    const [vehicleResponse, riderResponse, deliveryResponse] =
    await Promise.all([
      apiRequest<{
        success: boolean
        data: { vehicles: FleetVehicle[] }
      }>('/admin/fleet/vehicles', {}, 'internal'),

      apiRequest<{
        success: boolean
        data: { riders: Rider[] }
      }>('/admin/riders', {}, 'internal'),

      apiRequest<{
        success: boolean
        data: { deliveries: ReadyDelivery[] }
      }>('/admin/riders/deliveries/ready', {}, 'internal'),
    ])
    setVehicles(
      Array.isArray(vehicleResponse.data?.vehicles)
        ? vehicleResponse.data.vehicles
        : [],
    )

    setRiders(
      Array.isArray(riderResponse.data?.riders)
        ? riderResponse.data.riders
        : [],
    )

    setDeliveries(
      Array.isArray(deliveryResponse.data?.deliveries)
        ? deliveryResponse.data.deliveries
        : [],
    )
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : 'Unable to load Fleet Batch form data.',
    )
  } finally {
    setLoadingForm(false)
  }
}


  function handleVehicleChange(nextVehicleId: string) {
    setVehicleId(nextVehicleId)
    setOperatorId('')
  }

  function toggleDelivery(deliveryId: string) {
    setSelectedDeliveryIds((current) =>
      current.includes(deliveryId)
        ? current.filter((id) => id !== deliveryId)
        : [...current, deliveryId],
    )
  }

  function toggleAllVisibleDeliveries() {
    const visibleIds = filteredDeliveries.map((delivery) => delivery.id)
    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedDeliveryIds.includes(id))

    setSelectedDeliveryIds((current) =>
      allSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : [...new Set([...current, ...visibleIds])],
    )
  }

  async function handleCreateBatch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!vehicleId || !operatorId || selectedDeliveryIds.length === 0) {
      setError('Please select a vehicle, an available operator, and at least one delivery.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
     const response = await apiRequest<{
        success: boolean
        message: string
      }>('/admin/fleet-batches', {
        method: 'POST',
        body: JSON.stringify({
          vehicleId,
          operatorRiderProfileId: operatorId,
          deliveryIds: selectedDeliveryIds,
          notes: notes.trim() || undefined,
        }),
      }, 'internal')

      setSuccess(response.message || 'Fleet Batch created successfully.')
      setShowCreateModal(false)
      await loadBatches()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to create Fleet Batch.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleBatchAction(
    batchId: string,
    action: 'start' | 'cancel',
  ) {
    const confirmed = window.confirm(
      action === 'start'
        ? 'Start this Fleet Batch?'
        : 'Cancel this Fleet Batch and release its deliveries?',
    )

    if (!confirmed) return

    setProcessingId(batchId)
    setError('')
    setSuccess('')

    try {
    const response = await apiRequest<{
        success: boolean
        message: string
      }>(`/admin/fleet-batches/${batchId}/${action}`, {
        method: 'PATCH',
      }, 'internal')

      setSuccess(response.message)
      await loadBatches()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Unable to ${action} Fleet Batch.`,
      )
    } finally {
      setProcessingId('')
    }
  }

  const plannedCount = batches.filter((batch) => batch.status === 'PLANNED').length
  const inProgressCount = batches.filter((batch) => batch.status === 'IN_PROGRESS').length

  function statusClass(status: BatchStatus) {
    switch (status) {
      case 'PLANNED':
        return 'bg-amber-50 text-amber-700'
      case 'IN_PROGRESS':
        return 'bg-blue-50 text-blue-700'
      case 'COMPLETED':
        return 'bg-green-50 text-green-700'
      default:
        return 'bg-slate-100 text-slate-600'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#2878E5]">
            MOVO GO ADMIN
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#102A4C] sm:text-3xl">
            Delivery Batches
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor and manage Fleet delivery operations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadBatches()}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => void openCreateModal()}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Create Batch
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 size={19} />
          <span>{success}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Batches</p>
          <p className="mt-2 text-3xl font-bold text-[#102A4C]">{batches.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Planned</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">{plannedCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">In Progress</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">{inProgressCount}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-[#102A4C]">Fleet Batch Records</h2>
            <p className="mt-1 text-xs text-slate-500">Showing the latest 50 batches.</p>
          </div>
          <Truck size={23} className="text-[#2878E5]" />
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading Fleet Batches...
          </div>
        ) : batches.length === 0 ? (
          <div className="p-12 text-center">
            <Truck size={36} className="mx-auto text-slate-300" />
            <p className="mt-3 font-semibold text-slate-700">No Fleet Batches yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Create a batch to assign ready deliveries to a Fleet vehicle.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {batches.map((batch) => {
              const activeItems = batch.items.filter((item) => !item.removedAt)
              const isProcessing = processingId === batch.id

              return (
                <div key={batch.id} className="space-y-4 p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-[#102A4C]">
                          {batch.vehicle.plateNumber}
                        </span>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusClass(batch.status)}`}>
                          {batch.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {batch.vehicle.fleet.name} · {batch.vehicle.vehicleType.name}
                      </p>
                    </div>
                    <p className="text-xs text-slate-400">
                      {new Date(batch.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="grid gap-3 text-sm sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-slate-400">Operator</p>
                      <p className="mt-1 font-semibold text-slate-700">
                        {batch.operator.user.firstName} {batch.operator.user.lastName}
                      </p>
                      <p className="text-xs text-slate-500">{batch.operator.user.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Active Deliveries</p>
                      <p className="mt-1 font-semibold text-slate-700">{activeItems.length}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Batch ID</p>
                      <p className="mt-1 break-all font-mono text-xs text-slate-500">{batch.id}</p>
                    </div>
                  </div>

                  {batch.notes && (
                    <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{batch.notes}</p>
                  )}

                  {activeItems.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Deliveries
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {activeItems.map((item) => (
                          <span key={item.id} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
                            {item.delivery.storeOrder.store.name} · {item.delivery.status}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {batch.status === 'PLANNED' && (
                    <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        disabled={isProcessing || activeItems.length === 0}
                        onClick={() => void handleBatchAction(batch.id, 'start')}
                        className="flex items-center gap-2 rounded-lg bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Play size={15} />
                        {isProcessing ? 'Processing...' : 'Start Batch'}
                      </button>
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => void handleBatchAction(batch.id, 'cancel')}
                        className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={15} />
                        Cancel Batch
                      </button>
                    </div>
                  )}

                  {batch.status === 'IN_PROGRESS' && (
                    <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-sm font-medium text-blue-700">
                      <Clock size={16} />
                      Batch currently in progress
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 sm:items-center sm:p-6">
          <div className="my-4 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-[#102A4C]">Create Fleet Batch</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Assign ready deliveries to an authorized vehicle operator.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <XCircle size={22} />
              </button>
            </div>

            {loadingForm ? (
              <div className="flex items-center justify-center gap-3 p-16 text-sm text-slate-500">
                <Loader2 size={20} className="animate-spin" />
                Loading vehicles, operators and deliveries...
              </div>
            ) : (
              <form onSubmit={handleCreateBatch} className="space-y-5 p-5">
                {error && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Fleet Vehicle
                    </label>
                    <select
                      value={vehicleId}
                      onChange={(event) => handleVehicleChange(event.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#2878E5]"
                    >
                      <option value="">Select vehicle</option>
                      {activeVehicles.map((vehicle) => (
                        <option key={vehicle.id} value={vehicle.id}>
                          {vehicle.plateNumber} · {vehicle.name || vehicle.vehicleType.name} · {vehicle.fleet.name}
                        </option>
                      ))}
                    </select>
                    {activeVehicles.length === 0 && (
                      <p className="mt-2 text-xs text-amber-700">
                        No active Fleet vehicles found.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Rider Operator
                    </label>
                    <select
                      value={operatorId}
                      onChange={(event) => setOperatorId(event.target.value)}
                      required
                      disabled={!vehicleId || authorizedRiders.length === 0}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#2878E5] disabled:bg-slate-50"
                    >
                      <option value="">Select available operator</option>
                      {authorizedRiders.map((rider) => (
                        <option key={rider.id} value={rider.id}>
                          {rider.user.firstName} {rider.user.lastName} · {rider.user.phone}
                        </option>
                      ))}
                    </select>
                    {vehicleId && authorizedRiders.length === 0 && (
                      <p className="mt-2 text-xs text-amber-700">
                        No authorized Rider is currently online and available for this vehicle.
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200">
                  <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-[#102A4C]">
                        Ready-for-Pickup Deliveries
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {selectedDeliveryIds.length} selected · {deliveries.length} available
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={toggleAllVisibleDeliveries}
                      disabled={filteredDeliveries.length === 0}
                      className="text-left text-sm font-semibold text-[#2878E5] disabled:opacity-40 sm:text-right"
                    >
                      {filteredDeliveries.length > 0 &&
                      filteredDeliveries.every((delivery) =>
                        selectedDeliveryIds.includes(delivery.id),
                      )
                        ? 'Deselect visible'
                        : 'Select visible'}
                    </button>
                  </div>

                  <div className="border-b border-slate-100 p-3">
                    <div className="relative">
                      <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        value={deliverySearch}
                        onChange={(event) => setDeliverySearch(event.target.value)}
                        placeholder="Search order, store or customer..."
                        className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#2878E5]"
                      />
                    </div>
                  </div>

                  <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                    {filteredDeliveries.length === 0 ? (
                      <div className="p-8 text-center">
                        <Package size={30} className="mx-auto text-slate-300" />
                        <p className="mt-2 text-sm font-semibold text-slate-600">
                          No ready deliveries found
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Deliveries appear here when their status is READY_FOR_PICKUP.
                        </p>
                      </div>
                    ) : (
                      filteredDeliveries.map((delivery) => {
                        const selected = selectedDeliveryIds.includes(delivery.id)
                        const order = delivery.storeOrder.order
                        const customer = `${order.customer.firstName} ${order.customer.lastName}`

                        return (
                          <label
                            key={delivery.id}
                            className={`flex cursor-pointer items-start gap-3 p-4 hover:bg-slate-50 ${selected ? 'bg-blue-50/50' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleDelivery(delivery.id)}
                              className="mt-1 h-4 w-4 accent-[#2878E5]"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-[#102A4C]">
                                  {order.orderNumber}
                                </span>
                                <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                                  READY FOR PICKUP
                                </span>
                              </div>
                              <p className="mt-1 text-sm text-slate-700">
                                {delivery.storeOrder.store.name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Customer: {customer}
                              </p>
                              {order.address?.barangay && (
                                <p className="mt-1 text-xs text-slate-400">
                                  {order.address.barangay.name || ''}
                                  {order.address.barangay.municipality?.name
                                    ? `, ${order.address.barangay.municipality.name}`
                                    : ''}
                                </p>
                              )}
                            </div>
                          </label>
                        )
                      })
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Batch Notes <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    rows={2}
                    maxLength={500}
                    placeholder="Add dispatch instructions or notes..."
                    className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#2878E5]"
                  />
                </div>

                <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={
                      saving ||
                      !vehicleId ||
                      !operatorId ||
                      selectedDeliveryIds.length === 0
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving && <Loader2 size={17} className="animate-spin" />}
                    {saving ? 'Creating Batch...' : `Create Batch (${selectedDeliveryIds.length})`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
