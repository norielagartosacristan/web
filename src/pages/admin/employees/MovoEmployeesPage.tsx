
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  RefreshCw,
  Search,
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Send,
  Loader2,
  CheckCircle2,
} from 'lucide-react'

import {
  getInternalEmployees,
  getAssignableMovoPermissions,
  createInternalEmployee,
  type MovoEmployee,
  type MovoPermission,
  type CreateMovoEmployeeInput,
  type MovoEmployeeRole,
  type MovoEmployeePosition,
} from '../../../services/internalEmployees'

import { useInternalAuth } from '../../../context/internal-auth/InternalAuthContext'

const PAGE_SIZE = 10

const POSITIONS: MovoEmployeePosition[] = [
  'OPERATIONS_STAFF',
  'CUSTOMER_SUPPORT',
  'FINANCE_STAFF',
  'MARKETING_STAFF',
]

const initialForm: CreateMovoEmployeeInput = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  role: 'MOVO_STAFF',
  position: 'OPERATIONS_STAFF',
  department: '',
  permissions: [],
}

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: 'bg-green-100 text-green-700',
    INACTIVE: 'bg-gray-100 text-gray-600',
    SUSPENDED: 'bg-red-100 text-red-700',
    ON_LEAVE: 'bg-amber-100 text-amber-700',
    TERMINATED: 'bg-red-100 text-red-700',
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[status] || 'bg-gray-100 text-gray-600'
      }`}
    >
      {formatLabel(status)}
    </span>
  )
}

export default function MovoEmployeesPage() {
  const { user } = useInternalAuth()

  const isSuperAdmin = user?.role === 'SUPER_ADMIN'

  const [employees, setEmployees] = useState<MovoEmployee[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [permissions, setPermissions] = useState<MovoPermission[]>([])
  const [permissionsLoading, setPermissionsLoading] = useState(false)
  const [form, setForm] = useState<CreateMovoEmployeeInput>(initialForm)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const loadEmployees = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true)
        } else {
          setLoading(true)
        }

        setError('')

        const response = await getInternalEmployees({
          page,
          limit: PAGE_SIZE,
          search,
        })

        setEmployees(response.data.employees)
        setTotal(response.data.pagination.total)
        setTotalPages(response.data.pagination.totalPages || 1)
      } catch (err) {
        console.error('Load MOVO employees error:', err)
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load MOVO employees.',
        )
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [page, search],
  )

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void loadEmployees()
    }, search ? 300 : 0)

    return () => window.clearTimeout(timeout)
  }, [loadEmployees, search])

  const groupedPermissions = useMemo(() => {
    return permissions.reduce<Record<string, MovoPermission[]>>(
      (groups, permission) => {
        if (!groups[permission.module]) {
          groups[permission.module] = []
        }

        groups[permission.module].push(permission)
        return groups
      },
      {},
    )
  }, [permissions])

  async function openCreateModal() {
    setForm(initialForm)
    setFormError('')
    setSuccessMessage('')
    setShowCreateModal(true)
    setPermissionsLoading(true)

    try {
      const response = await getAssignableMovoPermissions()
      setPermissions(response.data.permissions)
    } catch (err) {
      console.error('Load MOVO permissions error:', err)
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to load available permissions.',
      )
    } finally {
      setPermissionsLoading(false)
    }
  }

  function closeCreateModal() {
    if (submitting) return

    setShowCreateModal(false)
    setFormError('')
  }

  function togglePermission(permissionKey: string) {
    setForm((current) => {
      const exists = current.permissions.includes(permissionKey)

      return {
        ...current,
        permissions: exists
          ? current.permissions.filter((key) => key !== permissionKey)
          : [...current.permissions, permissionKey],
      }
    })
  }

  async function handleCreateEmployee(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    setFormError('')
    setSuccessMessage('')

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.department?.trim()
    ) {
      setFormError('Please complete all required employee information.')
      return
    }

    if (
      !isSuperAdmin &&
      form.role !== 'MOVO_STAFF'
    ) {
      setFormError('MOVO Admin can only create MOVO Staff accounts.')
      return
    }

    try {
      setSubmitting(true)

      const payload: CreateMovoEmployeeInput = {
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        department: form.department.trim(),
        permissions: form.permissions,
      }

      const response = await createInternalEmployee(payload)

      const invitationStatus =
        response.data?.employee?.invitationStatus

      setShowCreateModal(false)
      setForm(initialForm)

      setSuccessMessage(
        invitationStatus === 'FAILED'
          ? 'Employee created, but the invitation email could not be sent. You may resend the invitation later.'
          : 'Employee created successfully. Invitation email sent.',
      )

      await loadEmployees()
    } catch (err) {
      console.error('Create MOVO employee error:', err)
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to create employee.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const activeCount = employees.filter(
    (employee) =>
      employee.status === 'ACTIVE' &&
      employee.movoEmployeeProfile.employmentStatus === 'ACTIVE',
  ).length

  const inactiveCount = employees.filter(
    (employee) => employee.status !== 'ACTIVE',
  ).length

  const adminCount = employees.filter(
    (employee) => employee.role === 'MOVO_ADMIN',
  ).length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#102A4C]">
            MOVO Employees
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage internal MOVO employee accounts, roles, and access.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadEmployees(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? 'animate-spin' : ''}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => void openCreateModal()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={17} />
            Add Employee
          </button>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} className="shrink-0" />
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            className="ml-auto"
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Employees"
          value={total}
          icon={<Users size={20} />}
        />
        <SummaryCard
          label="Active on This Page"
          value={activeCount}
          icon={<UserCheck size={20} />}
        />
        <SummaryCard
          label="Inactive on This Page"
          value={inactiveCount}
          icon={<UserX size={20} />}
        />
        <SummaryCard
          label="MOVO Admins on This Page"
          value={adminCount}
          icon={<ShieldCheck size={20} />}
        />
      </div>

      {/* Employee Directory */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#102A4C]">
              Employee Directory
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search and view registered MOVO employees.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search name, email, or phone..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-gray-500">
            <RefreshCw size={18} className="animate-spin" />
            Loading employees...
          </div>
        ) : employees.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={36} className="mx-auto text-gray-300" />
            <h3 className="mt-3 font-semibold text-gray-700">
              No employees found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {search
                ? 'Try another search term.'
                : 'MOVO employee accounts will appear here.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Employee</th>
                    <th className="px-5 py-3 font-semibold">Position</th>
                    <th className="px-5 py-3 font-semibold">Department</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Permissions</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {employees.map((employee) => {
                    const profile = employee.movoEmployeeProfile

                    return (
                      <tr key={employee.id} className="hover:bg-gray-50">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-gray-800">
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {employee.email || 'No email'}
                          </div>
                          <div className="mt-1 text-xs text-gray-500">
                            {employee.phone}
                          </div>
                          <div className="mt-1 text-xs text-gray-400">
                            {profile.employeeCode}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {formatLabel(profile.position)}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {profile.department || '—'}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-md bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">
                            {formatLabel(employee.role)}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-700">
                          {profile.permissions.length}
                        </td>

                        <td className="px-5 py-4">
                          <div className="space-y-1">
                            <StatusBadge status={employee.status} />
                            {employee.mustChangePassword && (
                              <div className="text-xs text-amber-600">
                                Password change required
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Showing {employees.length} of {total} employees
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="min-w-24 text-center text-sm text-gray-600">
                  Page {page} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={page >= totalPages}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Create Employee Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-[#102A4C]">
                  Add MOVO Employee
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Create an account and send an employee invitation.
                </p>
              </div>

              <button
                type="button"
                onClick={closeCreateModal}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <form
              onSubmit={handleCreateEmployee}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-6 overflow-y-auto p-6">
                {formError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {formError}
                  </div>
                )}

                {/* Personal Information */}
                <section>
                  <h3 className="mb-4 text-sm font-bold text-[#102A4C]">
                    Personal Information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="First Name" required>
                      <input
                        required
                        minLength={2}
                        maxLength={100}
                        value={form.firstName}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            firstName: event.target.value,
                          })
                        }
                        placeholder="First name"
                        className="form-input"
                      />
                    </FormField>

                    <FormField label="Last Name" required>
                      <input
                        required
                        minLength={2}
                        maxLength={100}
                        value={form.lastName}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            lastName: event.target.value,
                          })
                        }
                        placeholder="Last name"
                        className="form-input"
                      />
                    </FormField>

                    <FormField label="Email Address" required>
                      <input
                        type="email"
                        required
                        maxLength={255}
                        value={form.email}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            email: event.target.value,
                          })
                        }
                        placeholder="employee@example.com"
                        className="form-input"
                      />
                    </FormField>

                    <FormField label="Phone Number" required>
                      <input
                        type="tel"
                        required
                        minLength={10}
                        maxLength={20}
                        value={form.phone}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            phone: event.target.value,
                          })
                        }
                        placeholder="09XXXXXXXXX"
                        className="form-input"
                      />
                    </FormField>
                  </div>
                </section>

                <div className="border-t border-gray-100" />

                {/* Employment Information */}
                <section>
                  <h3 className="mb-4 text-sm font-bold text-[#102A4C]">
                    Employment Information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Account Role" required>
                      <select
                        value={form.role}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            role: event.target.value as MovoEmployeeRole,
                            permissions: [],
                          })
                        }
                        className="form-input"
                      >
                        <option value="MOVO_STAFF">MOVO Staff</option>

                        {isSuperAdmin && (
                          <option value="MOVO_ADMIN">MOVO Admin</option>
                        )}
                      </select>

                      {!isSuperAdmin && (
                        <p className="mt-1 text-xs text-gray-500">
                          MOVO Admin accounts can only be created by Super Admin.
                        </p>
                      )}
                    </FormField>

                    <FormField label="Position" required>
                      <select
                        value={form.position}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            position: event.target.value as MovoEmployeePosition,
                          })
                        }
                        className="form-input"
                      >
                        {POSITIONS.map((position) => (
                          <option key={position} value={position}>
                            {formatLabel(position)}
                          </option>
                        ))}
                      </select>
                    </FormField>

                    <FormField label="Department" required>
                      <input
                        required
                        maxLength={100}
                        value={form.department || ''}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            department: event.target.value,
                          })
                        }
                        placeholder="e.g. Operations"
                        className="form-input"
                      />
                    </FormField>
                  </div>
                </section>

                <div className="border-t border-gray-100" />

                {/* Permissions */}
                <section>
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-[#102A4C]">
                      Assign Permissions
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Select the modules and actions this employee is allowed to access.
                    </p>
                  </div>

                  {permissionsLoading ? (
                    <div className="flex items-center justify-center gap-2 rounded-lg bg-gray-50 p-8 text-sm text-gray-500">
                      <Loader2 size={18} className="animate-spin" />
                      Loading permissions...
                    </div>
                  ) : Object.keys(groupedPermissions).length === 0 ? (
                    <div className="rounded-lg bg-gray-50 p-6 text-center text-sm text-gray-500">
                      No assignable permissions available.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(groupedPermissions).map(
                        ([module, modulePermissions]) => (
                          <div
                            key={module}
                            className="rounded-xl border border-gray-200 p-4"
                          >
                            <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-gray-500">
                              {formatLabel(module)}
                            </h4>

                            <div className="grid gap-3 sm:grid-cols-2">
                              {modulePermissions.map((permission) => (
                                <label
                                  key={permission.id}
                                  className="flex cursor-pointer items-start gap-3 rounded-lg p-2 transition hover:bg-gray-50"
                                >
                                  <input
                                    type="checkbox"
                                    checked={form.permissions.includes(
                                      permission.key,
                                    )}
                                    onChange={() =>
                                      togglePermission(permission.key)
                                    }
                                    className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#2878E5] focus:ring-[#2878E5]"
                                  />

                                  <span className="min-w-0">
                                    <span className="block text-sm font-medium text-gray-700">
                                      {permission.name}
                                    </span>
                                    {permission.description && (
                                      <span className="mt-0.5 block text-xs text-gray-400">
                                        {permission.description}
                                      </span>
                                    )}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ),
                      )}
                    </div>
                  )}

                  <p className="mt-3 text-xs text-gray-500">
                    {form.permissions.length} permission(s) selected.
                  </p>
                </section>

                {/* Invitation Notice */}
                <div className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50 p-4">
                  <Send size={18} className="mt-0.5 shrink-0 text-blue-600" />
                  <div>
                    <p className="text-sm font-semibold text-blue-800">
                      Employee Invitation
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-blue-700">
                      An invitation email will be sent to the employee.
                      They must accept the invitation and set their own password
                      before accessing the MOVO Admin Portal.
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  disabled={submitting}
                  className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || permissionsLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2878E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Creating Employee...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Create & Send Invitation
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

function FormField({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{label}</p>
        <div className="rounded-lg bg-blue-50 p-2 text-[#2878E5]">
          {icon}
        </div>
      </div>
      <p className="mt-3 text-2xl font-bold text-[#102A4C]">{value}</p>
    </div>
  )
}
