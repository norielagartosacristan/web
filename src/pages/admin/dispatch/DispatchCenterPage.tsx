import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle, CheckCircle2, Clock, Loader2, MapPin, Package,
  PackageCheck, Phone, Play, Plus, RefreshCw, Search, Truck, XCircle,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

type BatchStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

interface Delivery {
  id: string
  status: string
  createdAt?: string
  storeOrder: {
    total?: string | number
    store: { id?: string; name: string }
    order: {
      orderNumber: string
      customer: { firstName: string; lastName: string; phone: string }
      address?: {
        streetAddress?: string
        barangay?: {
          name?: string
          municipality?: { name?: string; province?: string }
        }
      } | null
    }
  }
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

interface Vehicle {
  id: string
  plateNumber: string
  name?: string | null
  isActive: boolean
  fleet: { name: string; isActive?: boolean }
  vehicleType: { name: string; isActive?: boolean; maxDeliveries?: number | null }
  operators: Array<{
    riderProfileId?: string
    isActive?: boolean
    revokedAt?: string | null
    riderProfile?: { id: string }
  }>
}

interface BatchItem {
  id: string
  deliveryId?: string
  removedAt: string | null
  delivery?: {
    id: string
    status: string
    storeOrder?: { store?: { name: string } }
  }
}

interface Batch {
  id: string
  status: BatchStatus
  notes?: string | null
  createdAt: string
  vehicle: {
    id: string
    name?: string | null
    plateNumber: string
    maxDeliveries?: number | null
    weightCapacityKg?: number | null
    volumeCapacityM3?: number | null
    loadCapacityUnits?: number | null
    vehicleType: { name: string; maxDeliveries?: number | null }
    fleet: { name: string }
  }
  operator: {
    isOnline?: boolean
    user: { firstName: string; lastName: string; phone: string; status: string }
  }
  items: BatchItem[]
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

const activeItems = (batch: Batch) =>
  batch.items.filter((item) => item.removedAt === null)

function statusStyle(status: BatchStatus) {
  if (status === 'PLANNED') return 'bg-amber-50 text-amber-700'
  if (status === 'IN_PROGRESS') return 'bg-blue-50 text-blue-700'
  if (status === 'COMPLETED') return 'bg-green-50 text-green-700'
  return 'bg-slate-100 text-slate-600'
}

function DispatchCenterPage() {
  const [batches, setBatches] = useState<Batch[]>([])
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [riders, setRiders] = useState<Rider[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingForm, setLoadingForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [processingId, setProcessingId] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showCreate, setShowCreate] = useState(false)
  const [vehicleId, setVehicleId] = useState('')
  const [operatorId, setOperatorId] = useState('')
  const [createIds, setCreateIds] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [createSearch, setCreateSearch] = useState('')

  const [selectedBatchId, setSelectedBatchId] = useState('')
  const [addIds, setAddIds] = useState<string[]>([])
  const [addSearch, setAddSearch] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [batchRes, deliveryRes] = await Promise.all([
        apiRequest<ApiResponse<Batch[]>>('/admin/fleet-batches', {}, 'internal'),
        apiRequest<ApiResponse<{ deliveries: Delivery[] }>>(
          '/admin/riders/deliveries/ready',
          {},
          'internal',
        ),
      ])
      const nextBatches = Array.isArray(batchRes.data) ? batchRes.data : []
      const nextDeliveries = Array.isArray(deliveryRes.data?.deliveries)
        ? deliveryRes.data.deliveries : []
      setBatches(nextBatches)
      setDeliveries(nextDeliveries)
      setAddIds((old) => old.filter((id) => nextDeliveries.some((d) => d.id === id)))
      setSelectedBatchId((old) =>
        nextBatches.some((b) => b.id === old && b.status === 'PLANNED')
          ? old
          : nextBatches.find((b) => b.status === 'PLANNED')?.id ?? '',
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dispatch data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void loadData() }, [loadData])

  const planned = useMemo(
    () => batches.filter((b) => b.status === 'PLANNED'), [batches],
  )
  const inProgress = useMemo(
    () => batches.filter((b) => b.status === 'IN_PROGRESS'), [batches],
  )
  const selectedBatch = planned.find((b) => b.id === selectedBatchId)

  const activeVehicles = useMemo(
    () => vehicles.filter((v) =>
      v.isActive && v.fleet.isActive !== false && v.vehicleType.isActive !== false,
    ), [vehicles],
  )
  const selectedVehicle = activeVehicles.find((v) => v.id === vehicleId)
  const authorizedRiders = useMemo(() => {
    if (!selectedVehicle) return []
    return selectedVehicle.operators
      .filter((op) => op.isActive !== false && !op.revokedAt)
      .map((op) => {
        const id = op.riderProfile?.id ?? op.riderProfileId
        return riders.find((r) => r.id === id) ?? null
      })
      .filter((r): r is Rider =>
        !!r && r.isOnline && r.isAvailable && r.user.status === 'ACTIVE',
      )
  }, [selectedVehicle, riders])

  const createVisible = useMemo(() => {
    const q = createSearch.trim().toLowerCase()
    if (!q) return deliveries
    return deliveries.filter((d) =>
      [d.storeOrder.order.orderNumber, d.storeOrder.store.name,
        d.storeOrder.order.customer.firstName, d.storeOrder.order.customer.lastName]
        .join(' ').toLowerCase().includes(q),
    )
  }, [deliveries, createSearch])

  const addVisible = useMemo(() => {
    const q = addSearch.trim().toLowerCase()
    if (!q) return deliveries
    return deliveries.filter((d) =>
      [d.storeOrder.order.orderNumber, d.storeOrder.store.name,
        d.storeOrder.order.customer.firstName, d.storeOrder.order.customer.lastName]
        .join(' ').toLowerCase().includes(q),
    )
  }, [deliveries, addSearch])

  const selectedCount = selectedBatch ? activeItems(selectedBatch).length : 0
  const deliveryLimit = selectedBatch
    ? selectedBatch.vehicle.maxDeliveries ??
      selectedBatch.vehicle.vehicleType.maxDeliveries ?? null
    : null
  const remaining = deliveryLimit === null ? null : Math.max(0, deliveryLimit - selectedCount)

  async function openCreateModal() {
    setShowCreate(true)
    setLoadingForm(true)
    setError('')
    setSuccess('')
    setVehicleId('')
    setOperatorId('')
    setCreateIds([])
    setNotes('')
    setCreateSearch('')
    try {
     const [vehicleRes, riderRes, deliveryRes] = await Promise.all([
  apiRequest<ApiResponse<{ vehicles: Vehicle[] }>>(
    '/admin/fleet/vehicles',
    {},
    'internal',
  ),
  apiRequest<ApiResponse<{ riders: Rider[] }>>(
    '/admin/riders',
    {},
    'internal',
  ),
  apiRequest<ApiResponse<{ deliveries: Delivery[] }>>(
    '/admin/riders/deliveries/ready',
    {},
    'internal',
  ),
])
      setVehicles(Array.isArray(vehicleRes.data?.vehicles) ? vehicleRes.data.vehicles : [])
      setRiders(Array.isArray(riderRes.data?.riders) ? riderRes.data.riders : [])
      setDeliveries(Array.isArray(deliveryRes.data?.deliveries) ? deliveryRes.data.deliveries : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load create-batch form.')
    } finally {
      setLoadingForm(false)
    }
  }

  function toggleId(id: string, setter: React.Dispatch<React.SetStateAction<string[]>>) {
    setter((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id])
  }

  function toggleVisibleCreate() {
    const ids = createVisible.map((d) => d.id)
    const all = ids.length > 0 && ids.every((id) => createIds.includes(id))
    setCreateIds((old) => all
      ? old.filter((id) => !ids.includes(id))
      : [...new Set([...old, ...ids])],
    )
  }

  async function createBatch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!vehicleId || !operatorId || createIds.length === 0) {
      setError('Select a vehicle, an available authorized operator, and at least one delivery.')
      return
    }
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const res = await apiRequest<ApiResponse<unknown>>(
        '/admin/fleet-batches',
        {
          method: 'POST',
          body: JSON.stringify({
            vehicleId,
            operatorRiderProfileId: operatorId,
            deliveryIds: createIds,
            notes: notes.trim() || undefined,
          }),
        },
        'internal',
      )
      setShowCreate(false)
      setCreateIds([])
      setSuccess(res.message || 'Fleet Batch created successfully.')
      setSelectedBatchId('')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create Fleet Batch.')
    } finally {
      setSaving(false)
    }
  }

  async function addDeliveries() {
    if (!selectedBatch || addIds.length === 0) {
      setError('Select a planned batch and at least one ready delivery.')
      return
    }
    if (remaining !== null && addIds.length > remaining) {
      setError(`Only ${remaining} delivery slot(s) remain in this vehicle.`)
      return
    }
    setSaving(true)
    setError('')
    setSuccess('')
    try {
     const res = await apiRequest<ApiResponse<{
        addedDeliveryCount: number
        totalDeliveryCount: number
      }>>(
        `/admin/fleet-batches/${selectedBatch.id}/deliveries`,
        {
          method: 'POST',
          body: JSON.stringify({ deliveryIds: addIds }),
        },
        'internal',
      )
      setSuccess(res.message ||
        `${res.data.addedDeliveryCount} deliveries added. Batch now has ${res.data.totalDeliveryCount}.`)
      setAddIds([])
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add deliveries.')
    } finally {
      setSaving(false)
    }
  }

  async function batchAction(id: string, action: 'start' | 'cancel') {
    const confirmed = window.confirm(action === 'start'
      ? 'Start this Fleet Batch? Make sure all intended deliveries are included.'
      : 'Cancel this planned Fleet Batch and release its deliveries?',
    )
    if (!confirmed) return
    setProcessingId(id)
    setError('')
    setSuccess('')
    try {
     const res = await apiRequest<ApiResponse<unknown>>(
        `/admin/fleet-batches/${id}/${action}`,
        { method: 'PATCH' },
        'internal',
      )
      setSuccess(res.message || `Fleet Batch ${action === 'start' ? 'started' : 'cancelled'}.`)
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to ${action} Fleet Batch.`)
    } finally {
      setProcessingId('')
    }
  }

  const totalAssigned = batches.reduce((n, b) => n + activeItems(b).length, 0)

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#2878E5]">MOVO GO ADMIN</p>
          <h1 className="mt-1 text-2xl font-bold text-[#102A4C] sm:text-3xl">Dispatch Center</h1>
          <p className="mt-2 text-sm text-slate-500">
            Create batches, assign deliveries, and manage fleet operations in one place.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void loadData()} disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-50">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button type="button" onClick={() => void openCreateModal()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2878E5] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700">
            <Plus size={17} /> Create Fleet Batch
          </button>
        </div>
      </header>

      {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle size={18} />{error}</div>}
      {success && <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"><CheckCircle2 size={18} />{success}</div>}

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ['Ready for Pickup', deliveries.length, 'text-orange-600'],
          ['Planned Batches', planned.length, 'text-amber-600'],
          ['In Progress', inProgress.length, 'text-blue-600'],
          ['Assigned Deliveries', totalAssigned, 'text-[#102A4C]'],
        ].map(([label, value, color]) => (
          <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{label}</p>
            <p className={`mt-2 text-3xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h2 className="font-bold text-[#102A4C]">Planned Batches</h2>
          <p className="mt-1 text-xs text-slate-500">Select a planned batch to add deliveries before starting it.</p>
        </div>
        {loading ? <p className="py-8 text-center text-sm text-slate-500">Loading batches...</p>
          : planned.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <Truck size={34} className="mx-auto text-slate-300" />
              <p className="mt-3 font-semibold text-slate-700">No planned Fleet Batch yet</p>
              <p className="mt-1 text-sm text-slate-500">Create your first batch here.</p>
              <button type="button" onClick={() => void openCreateModal()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white">
                <Plus size={16} /> Create First Batch
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {planned.map((batch) => {
                const count = activeItems(batch).length
                const limit = batch.vehicle.maxDeliveries ?? batch.vehicle.vehicleType.maxDeliveries ?? null
                const free = limit === null ? null : Math.max(0, limit - count)
                return (
                  <label key={batch.id} className={`flex cursor-pointer flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center ${selectedBatchId === batch.id ? 'border-[#2878E5] bg-blue-50/60' : 'border-slate-200 hover:bg-slate-50'}`}>
                    <div className="flex items-start gap-3">
                      <input type="radio" name="selectedBatch" checked={selectedBatchId === batch.id}
                        onChange={() => { setSelectedBatchId(batch.id); setAddIds([]); setError('') }}
                        className="mt-1 accent-[#2878E5]" />
                      <div>
                        <p className="font-bold text-[#102A4C]">{batch.vehicle.name || batch.vehicle.vehicleType.name} · {batch.vehicle.plateNumber}</p>
                        <p className="mt-1 text-sm text-slate-600">{batch.operator.user.firstName} {batch.operator.user.lastName}</p>
                        <p className="text-xs text-slate-500">{batch.vehicle.fleet.name}</p>
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-sm font-semibold text-slate-800">{count}{limit !== null ? ` / ${limit}` : ''} deliveries</p>
                      <p className="text-xs text-blue-600">{free === null ? 'No delivery-count limit' : `${free} slots remaining`}</p>
                    </div>
                  </label>
                )
              })}
            </div>
          )}
        {selectedBatch && (
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-2 font-semibold text-[#102A4C]"><Truck size={18} className="text-[#2878E5]" /> Selected Vehicle Capacity</div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div><p className="text-xs text-slate-500">Deliveries</p><p className="font-semibold">{selectedCount}{deliveryLimit !== null ? ` / ${deliveryLimit}` : ''}</p></div>
              <div><p className="text-xs text-slate-500">Weight Limit</p><p className="font-semibold">{selectedBatch.vehicle.weightCapacityKg ?? 'Default / Not set'}{selectedBatch.vehicle.weightCapacityKg != null ? ' kg' : ''}</p></div>
              <div><p className="text-xs text-slate-500">Volume Limit</p><p className="font-semibold">{selectedBatch.vehicle.volumeCapacityM3 ?? 'Default / Not set'}{selectedBatch.vehicle.volumeCapacityM3 != null ? ' m³' : ''}</p></div>
              <div><p className="text-xs text-slate-500">Load Units</p><p className="font-semibold">{selectedBatch.vehicle.loadCapacityUnits ?? 'Default / Not set'}</p></div>
            </div>
            <p className="mt-3 text-xs text-slate-500">Final service and cargo-capacity checks are enforced by the backend.</p>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <h2 className="font-bold text-[#102A4C]">Ready-for-Pickup Deliveries</h2>
          <p className="mt-1 text-xs text-slate-500">Select multiple deliveries to add to the selected planned batch.</p>
        </div>
        <div className="border-b border-slate-100 p-3">
          <div className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={addSearch} onChange={(e) => setAddSearch(e.target.value)} placeholder="Search order, store or customer..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#2878E5]" />
          </div>
        </div>
        {loading ? <div className="p-10 text-center text-sm text-slate-500">Loading deliveries...</div>
          : addVisible.length === 0 ? <div className="p-10 text-center"><PackageCheck size={34} className="mx-auto text-slate-300" /><p className="mt-3 text-sm text-slate-500">No ready deliveries available.</p></div>
          : <div className="divide-y divide-slate-100">
            {addVisible.map((delivery) => {
              const order = delivery.storeOrder.order
              const address = order.address
              const checked = addIds.includes(delivery.id)
              return (
                <label key={delivery.id} className={`flex cursor-pointer gap-3 p-5 ${checked ? 'bg-blue-50/60' : 'hover:bg-slate-50'}`}>
                  <input type="checkbox" checked={checked} disabled={!selectedBatch || saving}
                    onChange={() => toggleId(delivery.id, setAddIds)} className="mt-1 h-4 w-4 accent-[#2878E5]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row">
                      <div><p className="text-xs uppercase text-slate-400">Order Number</p><p className="mt-1 font-bold text-[#102A4C]">{order.orderNumber}</p></div>
                      <span className="h-fit rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">READY FOR PICKUP</span>
                    </div>
                    <div className="mt-3 grid gap-3 md:grid-cols-3">
                      <div><p className="text-xs text-slate-500">Merchant Store</p><p className="mt-1 font-semibold text-slate-800">{delivery.storeOrder.store.name}</p></div>
                      <div><p className="text-xs text-slate-500">Customer</p><p className="mt-1 font-semibold text-slate-800">{order.customer.firstName} {order.customer.lastName}</p><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><Phone size={12} />{order.customer.phone}</p></div>
                      <div><p className="text-xs text-slate-500">Delivery Address</p><p className="mt-1 flex items-start gap-1 text-sm text-slate-700"><MapPin size={14} className="mt-0.5 shrink-0 text-slate-400" /><span>{address?.streetAddress ? `${address.streetAddress}, ` : ''}{address?.barangay?.name ?? 'Address unavailable'}{address?.barangay?.municipality?.name ? `, ${address.barangay.municipality.name}` : ''}</span></p></div>
                    </div>
                  </div>
                </label>
              )
            })}
          </div>}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 bg-blue-50 p-5 sm:flex-row sm:items-center">
          <div><p className="font-semibold text-blue-900">Add deliveries to planned batch</p><p className="mt-1 text-sm text-blue-800">{addIds.length} selected{remaining !== null ? ` · ${remaining} slots remaining` : ''}</p></div>
          <button type="button" onClick={() => void addDeliveries()} disabled={saving || !selectedBatch || addIds.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle2 size={17} />} Add to Fleet Batch
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5"><h2 className="font-bold text-[#102A4C]">Fleet Operations</h2><p className="mt-1 text-xs text-slate-500">Start planned batches and monitor active operations.</p></div>
        {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading operations...</p>
          : batches.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No batch records yet.</p>
          : <div className="divide-y divide-slate-100">
            {batches.map((batch) => {
              const items = activeItems(batch)
              const busy = processingId === batch.id
              return (
                <div key={batch.id} className="space-y-4 p-5">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div><div className="flex flex-wrap items-center gap-2"><span className="font-bold text-[#102A4C]">{batch.vehicle.plateNumber}</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle(batch.status)}`}>{batch.status.replace('_', ' ')}</span></div><p className="mt-1 text-sm text-slate-600">{batch.vehicle.fleet.name} · {batch.vehicle.vehicleType.name}</p></div>
                    <p className="text-xs text-slate-400">{new Date(batch.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="grid gap-3 text-sm sm:grid-cols-3">
                    <div><p className="text-xs text-slate-400">Rider Operator</p><p className="mt-1 font-semibold text-slate-700">{batch.operator.user.firstName} {batch.operator.user.lastName}</p><p className="text-xs text-slate-500">{batch.operator.user.phone}</p></div>
                    <div><p className="text-xs text-slate-400">Active Deliveries</p><p className="mt-1 font-semibold text-slate-700">{items.length}</p></div>
                    <div><p className="text-xs text-slate-400">Batch ID</p><p className="mt-1 break-all font-mono text-xs text-slate-500">{batch.id}</p></div>
                  </div>
                  {batch.notes && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{batch.notes}</p>}
                  {items.length > 0 && <div className="flex flex-wrap gap-2">{items.map((item) => <span key={item.id} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600">{item.delivery?.storeOrder?.store?.name ?? item.deliveryId ?? item.id}{item.delivery?.status ? ` · ${item.delivery.status}` : ''}</span>)}</div>}
                  {batch.status === 'PLANNED' && <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    <button type="button" disabled={busy || items.length === 0} onClick={() => void batchAction(batch.id, 'start')}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />} Start Batch</button>
                    <button type="button" disabled={busy} onClick={() => void batchAction(batch.id, 'cancel')}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 disabled:opacity-50"><XCircle size={15} /> Cancel Batch</button>
                  </div>}
                  {batch.status === 'IN_PROGRESS' && <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-sm font-medium text-blue-700"><Clock size={16} /> Batch currently in progress</div>}
                </div>
              )
            })}
          </div>}
      </section>

      {showCreate && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 sm:items-center sm:p-6">
        <div className="my-4 w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div><h2 className="text-lg font-bold text-[#102A4C]">Create Fleet Batch</h2><p className="mt-1 text-sm text-slate-500">Assign ready deliveries to an authorized vehicle operator.</p></div>
            <button type="button" onClick={() => setShowCreate(false)} disabled={saving} aria-label="Close modal" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><XCircle size={22} /></button>
          </div>
          {loadingForm ? <div className="flex items-center justify-center gap-3 p-16 text-sm text-slate-500"><Loader2 size={20} className="animate-spin" />Loading vehicles, operators and deliveries...</div>
            : <form onSubmit={createBatch} className="space-y-5 p-5">
              {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={18} />{error}</div>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-2 block text-sm font-semibold text-slate-700">Fleet Vehicle</label>
                  <select value={vehicleId} onChange={(e) => { setVehicleId(e.target.value); setOperatorId('') }} required className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#2878E5]">
                    <option value="">Select vehicle</option>{activeVehicles.map((v) => <option key={v.id} value={v.id}>{v.plateNumber} · {v.name || v.vehicleType.name} · {v.fleet.name}</option>)}
                  </select>{activeVehicles.length === 0 && <p className="mt-2 text-xs text-amber-700">No active Fleet vehicles found.</p>}
                </div>
                <div><label className="mb-2 block text-sm font-semibold text-slate-700">Rider Operator</label>
                  <select value={operatorId} onChange={(e) => setOperatorId(e.target.value)} required disabled={!vehicleId || authorizedRiders.length === 0} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#2878E5] disabled:bg-slate-50">
                    <option value="">Select available operator</option>{authorizedRiders.map((r) => <option key={r.id} value={r.id}>{r.user.firstName} {r.user.lastName} · {r.user.phone}</option>)}
                  </select>{vehicleId && authorizedRiders.length === 0 && <p className="mt-2 text-xs text-amber-700">No authorized Rider is currently online and available for this vehicle.</p>}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
                  <div><h3 className="font-semibold text-[#102A4C]">Ready-for-Pickup Deliveries</h3><p className="mt-1 text-xs text-slate-500">{createIds.length} selected · {deliveries.length} available</p></div>
                  <button type="button" onClick={toggleVisibleCreate} disabled={createVisible.length === 0} className="text-left text-sm font-semibold text-[#2878E5] disabled:opacity-40 sm:text-right">{createVisible.length > 0 && createVisible.every((d) => createIds.includes(d.id)) ? 'Deselect visible' : 'Select visible'}</button>
                </div>
                <div className="border-b border-slate-100 p-3"><div className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={createSearch} onChange={(e) => setCreateSearch(e.target.value)} placeholder="Search order, store or customer..." className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#2878E5]" /></div></div>
                <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                  {createVisible.length === 0 ? <div className="p-8 text-center"><Package size={30} className="mx-auto text-slate-300" /><p className="mt-2 text-sm font-semibold text-slate-600">No ready deliveries found</p></div>
                    : createVisible.map((d) => {
                      const order = d.storeOrder.order
                      const checked = createIds.includes(d.id)
                      return <label key={d.id} className={`flex cursor-pointer items-start gap-3 p-4 hover:bg-slate-50 ${checked ? 'bg-blue-50/50' : ''}`}>
                        <input type="checkbox" checked={checked} onChange={() => toggleId(d.id, setCreateIds)} className="mt-1 h-4 w-4 accent-[#2878E5]" />
                        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold text-[#102A4C]">{order.orderNumber}</span><span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">READY FOR PICKUP</span></div>
                          <p className="mt-1 text-sm text-slate-700">{d.storeOrder.store.name}</p><p className="mt-1 text-xs text-slate-500">Customer: {order.customer.firstName} {order.customer.lastName}</p>
                          {order.address?.barangay && <p className="mt-1 text-xs text-slate-400">{order.address.streetAddress ? `${order.address.streetAddress}, ` : ''}{order.address.barangay.name || ''}{order.address.barangay.municipality?.name ? `, ${order.address.barangay.municipality.name}` : ''}</p>}
                        </div>
                      </label>
                    })}
                </div>
              </div>
              <div><label className="mb-2 block text-sm font-semibold text-slate-700">Batch Notes <span className="font-normal text-slate-400">(optional)</span></label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={500} placeholder="Add dispatch instructions or notes..." className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#2878E5]" /></div>
              <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
                <button type="button" onClick={() => setShowCreate(false)} disabled={saving} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Close</button>
                <button type="submit" disabled={saving || !vehicleId || !operatorId || createIds.length === 0} className="flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{saving && <Loader2 size={17} className="animate-spin" />}{saving ? 'Creating Batch...' : `Create Batch (${createIds.length})`}</button>
              </div>
            </form>}
        </div>
      </div>}
    </div>
  )
}

export default DispatchCenterPage
