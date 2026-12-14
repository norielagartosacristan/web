
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  RefreshCw,
  Pencil,
  Power,
  X,
  Truck,
  Settings2,
  Check,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

interface DeliveryServiceType {
  id: string
  name: string
  description?: string | null
  isActive: boolean
  vehicleTypes?: {
    vehicleTypeId: string
    isActive: boolean
    vehicleType: {
      id: string
      name: string
    }
  }[]
  _count?: {
    deliveries: number
  }
}

interface VehicleType {
  id: string
  name: string
  description?: string | null
  isActive: boolean
  services?: {
    deliveryServiceTypeId: string
    isActive: boolean
    deliveryServiceType: {
      id: string
      name: string
    }
  }[]
}

interface ServiceForm {
  name: string
  description: string
}

const emptyForm: ServiceForm = {
  name: '',
  description: '',
}

export default function DeliveryServiceTypesPage() {
  const [serviceTypes, setServiceTypes] = useState<DeliveryServiceType[]>([])
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingService, setEditingService] =
    useState<DeliveryServiceType | null>(null)
  const [form, setForm] = useState<ServiceForm>(emptyForm)

  const [compatibilityVehicle, setCompatibilityVehicle] =
    useState<VehicleType | null>(null)
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([])
  const [compatibilitySaving, setCompatibilitySaving] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
     const [serviceResult, vehicleResult] = await Promise.all([
      apiRequest<ApiResponse<{ serviceTypes: DeliveryServiceType[] }>>(
        '/admin/fleet/service-types',
        {},
        'internal',
      ),
      apiRequest<ApiResponse<{ vehicleTypes: VehicleType[] }>>(
        '/admin/fleet/vehicle-types',
        {},
        'internal',
      ),
    ])

      setServiceTypes(serviceResult.data.serviceTypes || [])
      setVehicleTypes(vehicleResult.data.vehicleTypes || [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Delivery Service Types.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  function openCreateModal() {
    setEditingService(null)
    setForm(emptyForm)
    setError('')
    setModalOpen(true)
  }

  function openEditModal(service: DeliveryServiceType) {
    setEditingService(service)
    setForm({
      name: service.name,
      description: service.description || '',
    })
    setError('')
    setModalOpen(true)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (form.name.trim().length < 2) {
      setError('Service name must contain at least 2 characters.')
      return
    }

    setSaving(true)

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || undefined,
    }

    try {
      if (editingService) {
            await apiRequest<ApiResponse<{ serviceType: DeliveryServiceType }>>(
        `/admin/fleet/service-types/${editingService.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        },
        'internal',
      )
        setSuccess('Delivery Service Type updated successfully.')
      } else {
       await apiRequest<ApiResponse<{ serviceType: DeliveryServiceType }>>(
          '/admin/fleet/service-types',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          'internal',
        )
        setSuccess('Delivery Service Type created successfully.')
      }

      setModalOpen(false)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save service type.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function toggleService(service: DeliveryServiceType) {
    const action = service.isActive ? 'deactivate' : 'activate'

    if (
      !window.confirm(
        `Are you sure you want to ${action} "${service.name}"?`,
      )
    ) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await apiRequest<ApiResponse<{ serviceType: DeliveryServiceType }>>(
        `/admin/fleet/service-types/${service.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ isActive: !service.isActive }),
        },
        'internal',
      )

      setSuccess(`Service Type ${action}d successfully.`)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update service type.',
      )
    }
  }

  function openCompatibility(vehicleType: VehicleType) {
    const compatibleIds =
      vehicleType.services
        ?.filter((item) => item.isActive)
        .map((item) => item.deliveryServiceTypeId) || []

    setCompatibilityVehicle(vehicleType)
    setSelectedServiceIds(compatibleIds)
    setError('')
  }

  function toggleSelectedService(serviceId: string) {
    setSelectedServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId],
    )
  }

  async function saveCompatibility() {
    if (!compatibilityVehicle) return

    setCompatibilitySaving(true)
    setError('')
    setSuccess('')

    try {
     await apiRequest<ApiResponse<{ vehicleType: VehicleType }>>(
        `/admin/fleet/vehicle-types/${compatibilityVehicle.id}/services`,
        {
          method: 'PUT',
          body: JSON.stringify({
            serviceTypeIds: selectedServiceIds,
          }),
        },
        'internal',
      )

      setSuccess(
        `Vehicle compatibility for ${compatibilityVehicle.name} updated successfully.`,
      )
      setCompatibilityVehicle(null)
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save vehicle compatibility.',
      )
    } finally {
      setCompatibilitySaving(false)
    }
  }

  const activeServices = serviceTypes.filter((item) => item.isActive)
  const inactiveServices = serviceTypes.filter((item) => !item.isActive)
  const activeVehicleTypes = vehicleTypes.filter((item) => item.isActive)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#102A4C] p-2.5 text-white">
            <Truck size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#102A4C]">
              Delivery Service Types
            </h2>
            <p className="text-sm text-slate-500">
              Manage delivery services and compatible vehicle types.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#102A4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1b426f]"
          >
            <Plus size={17} />
            Add Service Type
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
          <p className="text-sm text-slate-500">Total Services</p>
          <p className="mt-2 text-3xl font-bold text-[#102A4C]">
            {serviceTypes.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Active Services</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {activeServices.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Inactive Services</p>
          <p className="mt-2 text-3xl font-bold text-slate-500">
            {inactiveServices.length}
          </p>
        </div>
      </div>

      {/* Service Types */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-bold text-[#102A4C]">Service Type Records</h3>
          <p className="mt-1 text-xs text-slate-500">
            Create and maintain the services offered by MOVO GO.
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            Loading service types...
          </div>
        ) : serviceTypes.length === 0 ? (
          <div className="p-12 text-center">
            <Truck className="mx-auto mb-3 text-slate-300" size={35} />
            <p className="font-semibold text-slate-600">
              No service types found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Add your first Delivery Service Type.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Service Name</th>
                  <th className="px-5 py-4">Description</th>
                  <th className="px-5 py-4">Compatible Vehicles</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {serviceTypes.map((service) => {
                  const compatibleVehicles =
                    service.vehicleTypes?.filter((item) => item.isActive) || []

                  return (
                    <tr key={service.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-bold text-[#102A4C]">
                          {service.name}
                        </p>
                      </td>

                      <td className="max-w-[250px] px-5 py-4 text-slate-500">
                        {service.description || '—'}
                      </td>

                      <td className="px-5 py-4">
                        {compatibleVehicles.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {compatibleVehicles.map((item) => (
                              <span
                                key={item.vehicleTypeId}
                                className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700"
                              >
                                {item.vehicleType.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Not configured
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            service.isActive
                              ? 'bg-green-50 text-green-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {service.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(service)}
                            title="Edit service"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-[#2878E5] hover:text-[#2878E5]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => void toggleService(service)}
                            title={service.isActive ? 'Deactivate' : 'Activate'}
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

      {/* Vehicle Compatibility */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Settings2 size={19} className="text-[#2878E5]" />
            <h3 className="font-bold text-[#102A4C]">
              Vehicle Compatibility
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Select which active delivery services each Vehicle Type can handle.
          </p>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading vehicle types...
          </div>
        ) : activeVehicleTypes.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No active Vehicle Types. Create a Vehicle Type first.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activeVehicleTypes.map((vehicleType) => {
              const compatibleCount =
                vehicleType.services?.filter((item) => item.isActive).length || 0

              return (
                <div
                  key={vehicleType.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600">
                      <Truck size={19} />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">
                        {vehicleType.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {compatibleCount} compatible service(s)
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openCompatibility(vehicleType)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2878E5]/30 px-4 py-2.5 text-sm font-semibold text-[#2878E5] hover:bg-blue-50"
                  >
                    <Settings2 size={16} />
                    Configure Services
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Service Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="font-bold text-[#102A4C]">
                  {editingService ? 'Edit Service Type' : 'Add Service Type'}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the delivery service information.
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

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Service Name <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. Standard Delivery"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Describe this delivery service..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#2878E5]"
                />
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
                    : editingService
                      ? 'Save Changes'
                      : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Compatibility Modal */}
      {compatibilityVehicle && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="font-bold text-[#102A4C]">
                  Configure Vehicle Services
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {compatibilityVehicle.name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCompatibilityVehicle(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <p className="text-sm text-slate-600">
                Select the delivery services this vehicle type is allowed to
                handle.
              </p>

              {serviceTypes.filter((service) => service.isActive).length ===
              0 ? (
                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                  No active Delivery Service Types available. Add a service
                  first.
                </div>
              ) : (
                <div className="space-y-2">
                  {serviceTypes
                    .filter((service) => service.isActive)
                    .map((service) => {
                      const checked = selectedServiceIds.includes(service.id)

                      return (
                        <button
                          type="button"
                          key={service.id}
                          onClick={() => toggleSelectedService(service.id)}
                          className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition ${
                            checked
                              ? 'border-[#2878E5] bg-blue-50'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {service.name}
                            </p>
                            {service.description && (
                              <p className="mt-1 text-xs text-slate-500">
                                {service.description}
                              </p>
                            )}
                          </div>

                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-md border ${
                              checked
                                ? 'border-[#2878E5] bg-[#2878E5] text-white'
                                : 'border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            <Check size={15} />
                          </span>
                        </button>
                      )
                    })}
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setCompatibilityVehicle(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => void saveCompatibility()}
                  disabled={
                    compatibilitySaving ||
                    serviceTypes.filter((service) => service.isActive)
                      .length === 0
                  }
                  className="rounded-xl bg-[#2878E5] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {compatibilitySaving ? 'Saving...' : 'Save Compatibility'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
