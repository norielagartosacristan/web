
import { useCallback, useEffect, useState } from 'react'
import {
  Bike,
  RefreshCw,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  Phone,
  Hash,
  Mail,
} from 'lucide-react'
import { apiRequest, apiRequestBlob } from '../../../services/api'
import RiderApplicationsPanel from './RiderApplicationsPanel'

interface Rider {
  id: string
  vehicleType: string | null
  plateNumber: string | null
  isAvailable: boolean
  isOnline: boolean
  deliveries: {
    id: string
    status: string
  }[]
  user: {
    id: string
    firstName: string
    lastName: string
    email?: string | null
    phone: string
    role?: string
    status?: string
  }
}

interface RidersResponse {
  success: boolean
  data: {
    riders: Rider[]
  }
}

interface CreateRiderResponse {
  success: boolean
  message: string
  data: {
    rider: Rider
  }
}

interface RiderForm {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
  vehicleType: string
  plateNumber: string
}

const initialForm: RiderForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  vehicleType: 'Motorcycle',
  plateNumber: '',
}

export default function AdminRidersPage() {
  const [riders, setRiders] = useState<Rider[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<RiderForm>(initialForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selfieUrls, setSelfieUrls] = useState<Record<string, string>>({})
  const [selectedRider, setSelectedRider] = useState<Rider | null>(null)
  const totalRiders = riders.length

const hasActiveDelivery = (rider: Rider) =>
  rider.deliveries?.some((delivery) =>
    ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT'].includes(delivery.status),
  ) ?? false

const availableRiders = riders.filter(
  (rider) => rider.isOnline && !hasActiveDelivery(rider),
).length

const busyRiders = riders.filter(
  (rider) => hasActiveDelivery(rider),
).length

const offlineRiders = riders.filter(
  (rider) => !rider.isOnline && !hasActiveDelivery(rider),
).length

  const loadRiders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await apiRequest<RidersResponse>(
        '/admin/riders',
        {},
        'internal',
      )

      setRiders(response.data.riders)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load riders.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadRiders()
  }, [loadRiders])

  useEffect(() => {
  let cancelled = false
  const objectUrls: string[] = []

  async function loadSelfies() {
    const results = await Promise.allSettled(
      riders.map(async (rider) => {
        const blob = await apiRequestBlob(
        `/admin/riders/applications/${rider.id}/documents/selfiePhoto`,
        'internal',
      )

        return {
          riderId: rider.id,
          url: URL.createObjectURL(blob),
        }
      }),
    )

    if (cancelled) {
      results.forEach((result) => {
        if (result.status === 'fulfilled') {
          URL.revokeObjectURL(result.value.url)
        }
      })
      return
    }

    const urls: Record<string, string> = {}

    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        urls[result.value.riderId] = result.value.url
        objectUrls.push(result.value.url)
      }
    })

    setSelfieUrls(urls)
  }

  if (riders.length > 0) {
    void loadSelfies()
  } else {
    setSelfieUrls({})
  }

  return () => {
    cancelled = true
    objectUrls.forEach((url) => URL.revokeObjectURL(url))
  }
}, [riders])

  function updateField(
    field: keyof RiderForm,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  async function handleCreateRider(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setCreating(true)
    setError('')
    setSuccess('')

    try {
     const response = await apiRequest<CreateRiderResponse>(
        '/admin/riders',
        {
          method: 'POST',
          body: JSON.stringify({
            ...form,
            email: form.email.trim(),
            vehicleType: form.vehicleType.trim(),
            plateNumber: form.plateNumber.trim(),
          }),
        },
        'internal',
      )

      setSuccess(
        response.message || 'Rider account created successfully.',
      )

      setForm(initialForm)
      setShowForm(false)

      await loadRiders()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create rider account.',
      )
    } finally {
      setCreating(false)
    }
  }


return (
  <div className="space-y-6">
    <RiderApplicationsPanel />

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold tracking-wider text-orange-600">
              MOVO
            </p>

            <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
              Rider Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Register and manage your delivery riders.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadRiders()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => {
                setError('')
                setSuccess('')
                setShowForm(true)
              }}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
            >
              <Plus size={17} />
              Add Rider
            </button>
          </div>
        </div>

       
        {/* Rider Summary */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
            label="Total Registered Riders"
            value={totalRiders}
            icon={<Bike size={24} />}
            color="orange"
        />

        <SummaryCard
            label="Available Riders"
            value={availableRiders}
            icon={<UserCheck size={24} />}
            color="green"
        />

        <SummaryCard
            label="Busy Riders"
            value={busyRiders}
            icon={<AlertCircle size={24} />}
            color="blue"
        />
        <SummaryCard
          label="Offline Riders"
          value={offlineRiders}
          icon={<AlertCircle size={24} />}
          color="blue"
        />
        </div>

        {/* Alerts */}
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

        {/* Create Rider Form */}
        {showForm && (
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Register New Rider
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Create a rider account and vehicle profile.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleCreateRider}
              className="space-y-5"
            >
              <div>
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Personal Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="First Name"
                    required
                    value={form.firstName}
                    onChange={(value) =>
                      updateField('firstName', value)
                    }
                    placeholder="Enter first name"
                  />

                  <FormField
                    label="Last Name"
                    required
                    value={form.lastName}
                    onChange={(value) =>
                      updateField('lastName', value)
                    }
                    placeholder="Enter last name"
                  />

                  <FormField
                    label="Phone Number"
                    required
                    value={form.phone}
                    onChange={(value) =>
                      updateField('phone', value)
                    }
                    placeholder="09XXXXXXXXX"
                    type="tel"
                  />

                  <FormField
                    label="Email Address"
                    value={form.email}
                    onChange={(value) =>
                      updateField('email', value)
                    }
                    placeholder="rider@example.com"
                    type="email"
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Account Security
                </h3>

                <div className="max-w-xl">
                  <FormField
                    label="Temporary Password"
                    required
                    value={form.password}
                    onChange={(value) =>
                      updateField('password', value)
                    }
                    placeholder="Minimum 8 characters"
                    type="password"
                  />
                </div>

                <p className="mt-2 text-xs text-gray-500">
                  Give the rider their login credentials securely.
                </p>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  Vehicle Information
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">
                      Vehicle Type
                    </label>

                    <select
                      value={form.vehicleType}
                      onChange={(event) =>
                        updateField('vehicleType', event.target.value)
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    >
                      <option value="Motorcycle">Motorcycle</option>
                      <option value="Bicycle">Bicycle</option>
                      <option value="Tricycle">Tricycle</option>
                      <option value="Car">Car</option>
                      <option value="Van">Van</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <FormField
                    label="Plate Number"
                    value={form.plateNumber}
                    onChange={(value) =>
                      updateField('plateNumber', value)
                    }
                    placeholder="Enter plate number"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={creating}
                  className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creating ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Create Rider Account
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Rider List */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Approved Riders
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Approved riders in your delivery fleet.
              </p>
            </div>

            <span className="text-sm font-medium text-gray-500">
              {riders.length} rider(s)
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <RefreshCw
                className="mx-auto animate-spin text-orange-500"
                size={28}
              />

              <p className="mt-3 text-sm text-gray-500">
                Loading riders...
              </p>
            </div>
          ) : riders.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <Bike size={28} />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                No Available Riders
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Register your first rider to start managing deliveries.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {riders.map((rider) => (
                <button
                    key={rider.id}
                    type="button"
                    onClick={() => setSelectedRider(rider)}
                    className="flex w-full flex-col justify-between gap-4 p-5 text-left transition hover:bg-blue-50/40 sm:flex-row sm:items-center"
                  >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#102A4C] text-lg font-bold text-white shadow-sm">
                        {selfieUrls[rider.id] ? (
                          <img
                            src={selfieUrls[rider.id]}
                            alt={`${rider.user.firstName} ${rider.user.lastName}`}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          `${rider.user.firstName.charAt(0)}${rider.user.lastName.charAt(0)}`.toUpperCase()
                        )}
                      </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900">
                        {rider.user.firstName} {rider.user.lastName}
                      </h3>

                      <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                        <Phone size={14} />
                        {rider.user.phone}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                        {rider.vehicleType && (
                          <span className="flex items-center gap-1">
                            <Bike size={13} />
                            {rider.vehicleType}
                          </span>
                        )}

                        {rider.plateNumber && (
                          <span className="flex items-center gap-1">
                            <Hash size={13} />
                            {rider.plateNumber}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {(() => {
                    const isBusy = hasActiveDelivery(rider)
                    const isOnline = rider.isOnline

                    const label = isBusy
                      ? 'ASSIGNED / BUSY'
                      : isOnline
                        ? 'AVAILABLE'
                        : 'OFFLINE'

                    const colorClass = isBusy
                      ? 'bg-blue-50 text-blue-700'
                      : isOnline
                        ? 'bg-green-50 text-green-700'
                        : 'bg-gray-100 text-gray-600'

                    const dotClass = isBusy
                      ? 'bg-blue-500'
                      : isOnline
                        ? 'bg-green-500'
                        : 'bg-gray-400'

                    return (
                      <span
                        className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${colorClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
                        {label}
                      </span>
                    )
                  })()}
                </button>
              ))}
            </div>
          )}
        </div>
          {selectedRider && (
  <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#102A4C]/60 p-3 backdrop-blur-sm">
    <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-gray-100 p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2878E5]">
            MOVO GO / Rider Fleet
          </p>
          <h2 className="mt-1 text-lg font-bold text-[#102A4C]">
            Rider Profile
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setSelectedRider(null)}
          className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
          aria-label="Close rider profile"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#102A4C] text-2xl font-bold text-white">
            {selfieUrls[selectedRider.id] ? (
              <img
                src={selfieUrls[selectedRider.id]}
                alt="Rider selfie"
                className="h-full w-full object-cover"
              />
            ) : (
              `${selectedRider.user.firstName.charAt(0)}${selectedRider.user.lastName.charAt(0)}`.toUpperCase()
            )}
          </div>

          <div className="min-w-0">
            <h3 className="text-xl font-bold text-[#102A4C]">
              {selectedRider.user.firstName}{' '}
              {selectedRider.user.lastName}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {selectedRider.user.phone}
            </p>
            <span className="mt-2 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
              APPROVED RIDER
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-bold text-[#102A4C]">
            Personal Information
          </h4>

          <InfoRow
            icon={<Phone size={16} />}
            label="Phone"
            value={selectedRider.user.phone}
          />

          <InfoRow
            icon={<Mail size={16} />}
            label="Email"
            value={selectedRider.user.email || 'Not provided'}
          />
        </div>

        <div className="space-y-3 border-t border-gray-100 pt-4">
          <h4 className="text-sm font-bold text-[#102A4C]">
            Vehicle Information
          </h4>

          <InfoRow
            icon={<Bike size={16} />}
            label="Vehicle Type"
            value={selectedRider.vehicleType || 'Not provided'}
          />

          <InfoRow
            icon={<Hash size={16} />}
            label="Plate Number"
            value={selectedRider.plateNumber || 'Not provided'}
          />
        </div>

        <div className="border-t border-gray-100 pt-4">
         <span
            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
              hasActiveDelivery(selectedRider)
                ? 'bg-blue-50 text-blue-700'
                : selectedRider.isOnline
                  ? 'bg-green-50 text-green-700'
                  : 'bg-gray-100 text-gray-600'
            }`}
          >
            {hasActiveDelivery(selectedRider)
              ? 'ASSIGNED / BUSY'
              : selectedRider.isOnline
                ? 'AVAILABLE'
                : 'OFFLINE'}
          </span>
        </div>
      </div>
    </div>
  </div>
)}
      </div>
  )
}

function SummaryCard({
  label,
  value,
  icon,
  color,
}: {
  label: string
  value: number
  icon: React.ReactNode
  color: 'orange' | 'green' | 'blue'
}) {
  const colors = {
    orange: 'bg-orange-50 text-orange-600',
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {value}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

function FormField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  type?: string
  required?: boolean
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        minLength={type === 'password' ? 8 : undefined}
        maxLength={type === 'password' ? 72 : undefined}
        autoComplete="off"
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
      />
    </div>
  )
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3">
      <span className="text-gray-400">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="break-words text-sm font-semibold text-gray-800">
          {value}
        </p>
      </div>
    </div>
  )
}