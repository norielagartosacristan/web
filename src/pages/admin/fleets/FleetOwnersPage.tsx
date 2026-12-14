
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Building2,
  UserPlus,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Plus,
  X,
  RefreshCw,
  Users,
  Phone,
  Mail,
  CalendarDays,
} from 'lucide-react'

import { apiRequest } from '../../../services/api'

interface FleetOwner {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string
  role: string
  status: string
  createdAt: string
  fleetOwnerProfile: {
    id: string
    fleet: {
      id: string
      name: string
      description: string | null
      isActive: boolean
      createdAt: string
    } | null
  } | null
}

interface FleetOwnersResponse {
  success: boolean
  message: string
  data: {
    fleetOwners: FleetOwner[]
  }
}

interface CreateFleetOwnerResponse {
  success: boolean
  message: string
  data: {
    fleetOwner: FleetOwner
  }
}

interface FleetOwnerForm {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
  fleetName: string
  fleetDescription: string
}

const initialForm: FleetOwnerForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  fleetName: '',
  fleetDescription: '',
}

export default function FleetOwnersPage() {
  const [fleetOwners, setFleetOwners] = useState<FleetOwner[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState<FleetOwnerForm>(initialForm)

  const [creating, setCreating] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const refreshFleetOwners = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true)

    try {
    const response = await apiRequest<FleetOwnersResponse>(
      '/admin/fleet-owners',
      {},
      'internal',
    )

      setFleetOwners(response.data.fleetOwners || [])
      setError('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load Fleet Owners.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    void refreshFleetOwners()
  }, [refreshFleetOwners])

  function updateField(field: keyof FleetOwnerForm, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function openModal() {
    setForm(initialForm)
    setShowPassword(false)
    setError('')
    setIsModalOpen(true)
  }

  function closeModal() {
    if (creating) return

    setIsModalOpen(false)
    setForm(initialForm)
    setShowPassword(false)
    setError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setCreating(true)
    setError('')
    setSuccess('')

    try {
     const response = await apiRequest<CreateFleetOwnerResponse>(
        '/admin/fleet-owners',
        {
          method: 'POST',
          body: JSON.stringify({
            ...form,
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            fleetName: form.fleetName.trim(),
            fleetDescription: form.fleetDescription.trim(),
          }),
        },
        'internal',
      )

      setSuccess(response.message || 'Fleet Owner created successfully.')
      setForm(initialForm)
      setIsModalOpen(false)
      setShowPassword(false)

      await refreshFleetOwners()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create Fleet Owner account.',
      )
    } finally {
      setCreating(false)
    }
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#2878E5]">
            MOVO GO ADMIN
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#102A4C] sm:text-3xl">
            Fleet Owners
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage registered Fleet Owners and their fleet accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d65c5]"
        >
          <Plus size={19} />
          Add Fleet Owner
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 size={19} className="shrink-0" />
          <div>
            <p className="font-semibold">{success}</p>
            <p className="mt-1 text-xs">
              Fleet Owner account and Fleet have been created.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSuccess('')}
            className="ml-auto text-green-700"
            aria-label="Dismiss success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && !isModalOpen && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Fleet Owners Records */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102A4C] text-white">
              <Building2 size={22} />
            </div>

            <div>
              <h2 className="font-bold text-[#102A4C]">
                Registered Fleet Owners
              </h2>
              <p className="text-xs text-slate-500">
                {fleetOwners.length} registered account(s)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refreshFleetOwners(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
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
            Loading Fleet Owners...
          </div>
        ) : fleetOwners.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Users size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-[#102A4C]">
              No Fleet Owners yet
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Start by registering your first Fleet Owner account.
            </p>

            <button
              type="button"
              onClick={openModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d65c5]"
            >
              <Plus size={17} />
              Add Fleet Owner
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Fleet Owner</th>
                    <th className="px-6 py-4 font-semibold">Contact</th>
                    <th className="px-6 py-4 font-semibold">Fleet Name</th>
                    <th className="px-6 py-4 font-semibold">Date Created</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {fleetOwners.map((owner) => {
                    const fleet = owner.fleetOwnerProfile?.fleet

                    return (
                      <tr
                        key={owner.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#102A4C]">
                            {owner.firstName} {owner.lastName}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Fleet Owner
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-slate-600">
                            <Phone size={14} className="text-slate-400" />
                            {owner.phone}
                          </div>

                          {owner.email && (
                            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                              <Mail size={13} className="text-slate-400" />
                              {owner.email}
                            </div>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <p className="font-medium text-[#102A4C]">
                            {fleet?.name || 'No Fleet'}
                          </p>
                          {fleet?.description && (
                            <p className="mt-1 max-w-xs truncate text-xs text-slate-400">
                              {fleet.description}
                            </p>
                          )}
                        </td>

                        <td className="px-6 py-4 text-slate-500">
                          <div className="flex items-center gap-2">
                            <CalendarDays size={14} />
                            {formatDate(owner.createdAt)}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              owner.status === 'ACTIVE'
                                ? 'bg-green-50 text-green-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {owner.status}
                          </span>

                          <p className="mt-1 text-xs text-slate-400">
                            Fleet {fleet?.isActive ? 'Active' : 'Inactive'}
                          </p>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Records */}
            <div className="space-y-3 p-4 md:hidden">
              {fleetOwners.map((owner) => {
                const fleet = owner.fleetOwnerProfile?.fleet

                return (
                  <div
                    key={owner.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#102A4C]">
                          {owner.firstName} {owner.lastName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {fleet?.name || 'No Fleet'}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          owner.status === 'ACTIVE'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {owner.status}
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-slate-500">
                      <p className="flex items-center gap-2">
                        <Phone size={14} />
                        {owner.phone}
                      </p>

                      {owner.email && (
                        <p className="flex items-center gap-2">
                          <Mail size={14} />
                          {owner.email}
                        </p>
                      )}

                      <p className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        Registered {formatDate(owner.createdAt)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* Add Fleet Owner Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#102A4C]/60 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="fleet-owner-modal-title"
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102A4C] text-white">
                  <Building2 size={22} />
                </div>

                <div>
                  <h2
                    id="fleet-owner-modal-title"
                    className="font-bold text-[#102A4C]"
                  >
                    Register New Fleet Owner
                  </h2>
                  <p className="text-xs text-slate-500">
                    Account and Fleet information
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={creating}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            {/* Modal Form */}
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

                {/* Personal Information */}
                <div>
                  <h3 className="mb-4 text-sm font-bold text-[#102A4C]">
                    Personal Information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="space-y-1.5 text-sm">
                      <span className="font-medium text-slate-700">
                        First Name *
                      </span>
                      <input
                        required
                        minLength={2}
                        maxLength={50}
                        value={form.firstName}
                        onChange={(e) =>
                          updateField('firstName', e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                        placeholder="First name"
                      />
                    </label>

                    <label className="space-y-1.5 text-sm">
                      <span className="font-medium text-slate-700">
                        Last Name *
                      </span>
                      <input
                        required
                        minLength={2}
                        maxLength={50}
                        value={form.lastName}
                        onChange={(e) =>
                          updateField('lastName', e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                        placeholder="Last name"
                      />
                    </label>

                    <label className="space-y-1.5 text-sm">
                      <span className="font-medium text-slate-700">
                        Email Address
                      </span>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                          updateField('email', e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                        placeholder="name@example.com"
                      />
                      <span className="text-xs text-slate-400">
                        Optional
                      </span>
                    </label>

                    <label className="space-y-1.5 text-sm">
                      <span className="font-medium text-slate-700">
                        Phone Number *
                      </span>
                      <input
                        required
                        minLength={10}
                        maxLength={20}
                        value={form.phone}
                        onChange={(e) =>
                          updateField('phone', e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                        placeholder="09XXXXXXXXX"
                      />
                    </label>

                    <label className="space-y-1.5 text-sm sm:col-span-2">
                      <span className="font-medium text-slate-700">
                        Temporary Password *
                      </span>

                      <div className="relative">
                        <input
                          required
                          type={showPassword ? 'text' : 'password'}
                          minLength={8}
                          maxLength={72}
                          value={form.password}
                          onChange={(e) =>
                            updateField('password', e.target.value)
                          }
                          className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                          placeholder="Minimum 8 characters"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowPassword((value) => !value)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Fleet Information */}
                <div className="border-t border-slate-100 pt-6">
                  <h3 className="mb-4 text-sm font-bold text-[#102A4C]">
                    Fleet Information
                  </h3>

                  <div className="space-y-4">
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium text-slate-700">
                        Fleet Name *
                      </span>
                      <input
                        required
                        minLength={2}
                        maxLength={100}
                        value={form.fleetName}
                        onChange={(e) =>
                          updateField('fleetName', e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                        placeholder="e.g. Ragay Express Fleet"
                      />
                    </label>

                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium text-slate-700">
                        Fleet Description
                      </span>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={form.fleetDescription}
                        onChange={(e) =>
                          updateField('fleetDescription', e.target.value)
                        }
                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-[#2878E5]/10"
                        placeholder="Describe the fleet (optional)"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:flex-row sm:px-6">
                <button
                  type="button"
                  disabled={creating}
                  onClick={() => {
                    setForm(initialForm)
                    setError('')
                    setShowPassword(false)
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Clear Form
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d65c5] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creating ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <UserPlus size={17} />
                      Create Fleet Owner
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
