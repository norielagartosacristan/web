
import { useCallback, useEffect, useState } from 'react'
import {
  RefreshCw,
  Truck,
  Users,
  PackageCheck,
  UserCheck,
  MapPin,
  Phone,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface AvailableRider {
  id: string
  vehicleType: string | null
  plateNumber: string | null
  user: {
    id: string
    firstName: string
    lastName: string
    phone: string
  }
}

interface ReadyDelivery {
  id: string
  status: string
  createdAt: string
  riderId: string | null
  storeOrder: {
    id: string
    total: string
    store: {
      id: string
      name: string
    }
    order: {
      orderNumber: string
      customer: {
        firstName: string
        lastName: string
        phone: string
      }
      address: {
        streetAddress: string
        barangay: {
          name: string
          municipality: {
            name: string
            province: string
          }
        }
      } | null
    }
  }
}

interface ReadyDeliveriesResponse {
  success: boolean
  data: {
    deliveries: ReadyDelivery[]
  }
}

interface AvailableRidersResponse {
  success: boolean
  data: {
    riders: AvailableRider[]
  }
}

function formatCurrency(value: string | number) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(Number(value || 0))
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function DispatchCenterPage() {
  const [deliveries, setDeliveries] = useState<ReadyDelivery[]>([])
  const [riders, setRiders] = useState<AvailableRider[]>([])
  const [selectedRiders, setSelectedRiders] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [assigningId, setAssigningId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const fetchDispatchData = useCallback(async () => {
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const [deliveryResponse, riderResponse] = await Promise.all([
        apiRequest<ReadyDeliveriesResponse>(
          '/admin/riders/deliveries/ready',
        ),
        apiRequest<AvailableRidersResponse>(
          '/admin/riders/available',
        ),
      ])

      setDeliveries(deliveryResponse.data.deliveries)
      setRiders(riderResponse.data.riders)
      setSelectedRiders({})
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dispatch information.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchDispatchData()
  }, [fetchDispatchData])

  const handleAssignRider = async (delivery: ReadyDelivery) => {
    const riderProfileId = selectedRiders[delivery.id]

    if (!riderProfileId) {
      setError('Please select a rider before assigning.')
      return
    }

    const selectedRider = riders.find(
      (rider) => rider.id === riderProfileId,
    )

    if (!selectedRider) {
      setError('Selected rider is no longer available.')
      return
    }

    const confirmed = window.confirm(
      `Assign ${selectedRider.user.firstName} ${selectedRider.user.lastName} to order ${delivery.storeOrder.order.orderNumber}?`,
    )

    if (!confirmed) return

    setAssigningId(delivery.id)
    setError('')
    setSuccessMessage('')

    try {
      await apiRequest(
        `/admin/riders/deliveries/${delivery.id}/assign`,
        {
          method: 'PATCH',
          body: JSON.stringify({ riderProfileId }),
        },
      )

      setSuccessMessage(
        `Rider ${selectedRider.user.firstName} ${selectedRider.user.lastName} successfully assigned to ${delivery.storeOrder.order.orderNumber}.`,
      )

      await fetchDispatchData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to assign rider. Please refresh and try again.',
      )
    } finally {
      setAssigningId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dispatch Center
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Assign available riders to orders ready for pickup.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchDispatchData()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Ready for Pickup
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {deliveries.length}
              </p>
            </div>
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <PackageCheck size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Available Riders
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {riders.length}
              </p>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <Users size={24} />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-gray-900">
              Ready for Pickup Orders
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Orders prepared by merchants and waiting for rider assignment.
            </p>
          </div>
          <PackageCheck size={21} className="text-orange-500" />
        </div>

        {loading ? (
          <div className="px-5 py-12 text-center text-sm text-gray-500">
            Loading dispatch information...
          </div>
        ) : deliveries.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <PackageCheck
              size={38}
              className="mx-auto text-gray-300"
            />
            <p className="mt-3 font-semibold text-gray-700">
              No orders waiting for dispatch
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Ready for pickup orders will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {deliveries.map((delivery) => {
              const address = delivery.storeOrder.order.address

              return (
                <div key={delivery.id} className="space-y-4 p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div>
                      <p className="text-xs font-medium uppercase text-gray-400">
                        Order Number
                      </p>
                      <h3 className="mt-1 font-bold text-gray-900">
                        {delivery.storeOrder.order.orderNumber}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Ready since {formatDate(delivery.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                        READY FOR PICKUP
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <p className="text-xs text-gray-500">Merchant Store</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {delivery.storeOrder.store.name}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {formatCurrency(delivery.storeOrder.total)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">Customer</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {delivery.storeOrder.order.customer.firstName}{' '}
                        {delivery.storeOrder.order.customer.lastName}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                        <Phone size={13} />
                        {delivery.storeOrder.order.customer.phone}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Delivery Address
                      </p>
                      {address ? (
                        <p className="mt-1 flex items-start gap-1 text-sm text-gray-700">
                          <MapPin
                            size={15}
                            className="mt-0.5 shrink-0 text-gray-400"
                          />
                          <span>
                            {address.streetAddress},{' '}
                            {address.barangay.name},{' '}
                            {address.barangay.municipality.name}
                          </span>
                        </p>
                      ) : (
                        <p className="mt-1 text-sm text-gray-400">
                          No address available
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 rounded-lg bg-gray-50 p-4 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <label
                        htmlFor={`rider-${delivery.id}`}
                        className="mb-2 block text-sm font-semibold text-gray-700"
                      >
                        Assign Available Rider
                      </label>

                      <select
                        id={`rider-${delivery.id}`}
                        value={selectedRiders[delivery.id] || ''}
                        onChange={(event) =>
                          setSelectedRiders((current) => ({
                            ...current,
                            [delivery.id]: event.target.value,
                          }))
                        }
                        disabled={riders.length === 0 || assigningId === delivery.id}
                        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                      >
                        <option value="">Select a rider</option>
                        {riders.map((rider) => (
                          <option key={rider.id} value={rider.id}>
                            {rider.user.firstName} {rider.user.lastName}
                            {rider.vehicleType ? ` · ${rider.vehicleType}` : ''}
                            {rider.plateNumber ? ` · ${rider.plateNumber}` : ''}
                          </option>
                        ))}
                      </select>

                      {riders.length === 0 && (
                        <p className="mt-2 text-xs text-orange-600">
                          No available riders at the moment.
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleAssignRider(delivery)}
                      disabled={
                        !selectedRiders[delivery.id] ||
                        assigningId === delivery.id ||
                        riders.length === 0
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <UserCheck size={17} />
                      {assigningId === delivery.id
                        ? 'Assigning...'
                        : 'Assign Rider'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <div className="flex items-start gap-3">
          <Truck size={20} className="mt-0.5 shrink-0 text-blue-600" />
          <div>
            <p className="text-sm font-semibold text-blue-900">
              Dispatch workflow
            </p>
            <p className="mt-1 text-sm text-blue-800">
              After successful assignment, the delivery status changes to
              ASSIGNED and the rider becomes unavailable for another
              assignment until their availability is restored.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DispatchCenterPage
