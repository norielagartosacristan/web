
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
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

interface Rider {
  id: string
  vehicleType: string | null
  plateNumber: string | null
  isAvailable: boolean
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
  const totalRiders = riders.length

const availableRiders = riders.filter(
  (rider) => rider.isAvailable,
).length

const busyRiders = riders.filter(
  (rider) => !rider.isAvailable,
).length

  const loadRiders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await apiRequest<RidersResponse>(
        '/admin/riders',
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

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold tracking-wider text-orange-600">
              BAYANDROP ADMIN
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                Available Riders
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Riders eligible for delivery assignment.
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
                <div
                  key={rider.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                      <Bike size={24} />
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

                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      rider.isAvailable
                        ? 'bg-green-50 text-green-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        rider.isAvailable
                          ? 'bg-green-500'
                          : 'bg-blue-500'
                      }`}
                    />
                    {rider.isAvailable ? 'AVAILABLE' : 'ASSIGNED / BUSY'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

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
