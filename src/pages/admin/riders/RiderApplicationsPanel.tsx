
import { useCallback, useEffect, useState } from 'react'
import {
  RefreshCw,
  UserRound,
  Phone,
  Mail,
  MapPin,
  Bike,
  FileImage,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  Clock,
  X,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react'
import { apiRequest, apiRequestBlob } from '../../../services/api'

type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

type Application = {
  id: string
  applicationStatus: ApplicationStatus
  address: string
  motorcycleMake: string
  motorcycleModel: string
  motorcycleColor: string
  plateNumber: string
  createdAt: string
  reviewedAt?: string | null
  rejectionReason?: string | null
  user: {
    id: string
    firstName: string
    lastName: string
    email: string | null
    phone: string
    status: string
  }
}

type ApplicationDetails = Application & {
  driversLicenseNumber: string
  documents: {
    driversLicenseFront: boolean
    driversLicenseBack: boolean
    motorcyclePhoto: boolean
    selfiePhoto: boolean
  }
}

type DocumentType =
  | 'driversLicenseFront'
  | 'driversLicenseBack'
  | 'motorcyclePhoto'
  | 'selfiePhoto'

type ApplicationsResponse = {
  success: boolean
  data: Application[]
}

type ApplicationDetailsResponse = {
  success: boolean
  data: ApplicationDetails
}

const statusOptions: {
  value: ApplicationStatus
  label: string
  description: string
  color: string
  icon: typeof Clock
}[] = [
  {
    value: 'PENDING',
    label: 'Pending',
    description: 'Applications waiting for review',
    color: 'orange',
    icon: Clock,
  },
  {
    value: 'APPROVED',
    label: 'Approved',
    description: 'Approved rider applications',
    color: 'green',
    icon: CheckCircle2,
  },
  {
    value: 'REJECTED',
    label: 'Rejected',
    description: 'Rejected rider applications',
    color: 'red',
    icon: XCircle,
  },
]

const documentLabels: Record<DocumentType, string> = {
  driversLicenseFront: "Driver's License — Front",
  driversLicenseBack: "Driver's License — Back",
  motorcyclePhoto: 'Motorcycle Photo',
  selfiePhoto: 'Rider Selfie',
}

const documentTypes: DocumentType[] = [
  'selfiePhoto',
  'driversLicenseFront',
  'driversLicenseBack',
  'motorcyclePhoto',
]

export default function RiderApplicationsPanel() {
  const [activeStatus, setActiveStatus] =
    useState<ApplicationStatus | null>(null)

  const [applications, setApplications] = useState<Application[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [details, setDetails] = useState<ApplicationDetails | null>(null)
  const [documents, setDocuments] = useState<
    Partial<Record<DocumentType, string>>
  >({})
  const [documentErrors, setDocumentErrors] = useState<
    Partial<Record<DocumentType, boolean>>
  >({})

  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadApplications = useCallback(async () => {
    if (!activeStatus) return

    setLoading(true)
    setError('')

    try {
     const response = await apiRequest<ApplicationsResponse>(
        `/admin/riders/applications?status=${activeStatus}`,
        {},
        'internal',
      )

      setApplications(response.data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load rider applications.',
      )
    } finally {
      setLoading(false)
    }
  }, [activeStatus])

  useEffect(() => {
    if (activeStatus) {
      void loadApplications()
    }
  }, [activeStatus, loadApplications])

  useEffect(() => {
    let cancelled = false
    const objectUrls: string[] = []

    async function loadDetails() {
      setDetails(null)
      setDocuments({})
      setDocumentErrors({})
      setShowRejectForm(false)
      setRejectReason('')

      if (!selectedId) return

      setDetailLoading(true)
      setError('')

      try {
       const response = await apiRequest<ApplicationDetailsResponse>(
          `/admin/riders/applications/${selectedId}`,
          {},
          'internal',
        )

        if (cancelled) return

        setDetails(response.data)

        const availableDocuments = documentTypes.filter(
          (type) => response.data.documents[type],
        )

        const results = await Promise.allSettled(
          availableDocuments.map(async (type) => {
        const blob = await apiRequestBlob(
            `/admin/riders/applications/${selectedId}/documents/${type}`,
            'internal',
          )

            return {
              type,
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

        const loaded: Partial<Record<DocumentType, string>> = {}
        const failed: Partial<Record<DocumentType, boolean>> = {}

        results.forEach((result, index) => {
          const type = availableDocuments[index]

          if (result.status === 'fulfilled') {
            loaded[type] = result.value.url
            objectUrls.push(result.value.url)
          } else {
            failed[type] = true
          }
        })

        setDocuments(loaded)
        setDocumentErrors(failed)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load application details.',
          )
        }
      } finally {
        if (!cancelled) {
          setDetailLoading(false)
        }
      }
    }

    void loadDetails()

    return () => {
      cancelled = true
      objectUrls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [selectedId])

  function closeApplications() {
    if (selectedId) return

    setActiveStatus(null)
    setApplications([])
    setError('')
  }

  function closeDetails() {
    if (reviewing) return

    setSelectedId('')
    setDetails(null)
    setDocuments({})
    setDocumentErrors({})
    setShowRejectForm(false)
    setRejectReason('')
  }

  async function handleApprove() {
    if (!details || details.applicationStatus !== 'PENDING') return

    const confirmed = window.confirm(
      `Approve the rider application of ${details.user.firstName} ${details.user.lastName}?`,
    )

    if (!confirmed) return

    setReviewing(true)
    setError('')
    setMessage('')

    try {
     const response = await apiRequest<{ message: string }>(
        `/admin/riders/applications/${details.id}/approve`,
        { method: 'PATCH' },
        'internal',
      )

      setMessage(response.message || 'Rider application approved.')
      setSelectedId('')
      setDetails(null)
      await loadApplications()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to approve application.',
      )
    } finally {
      setReviewing(false)
    }
  }

  async function handleReject() {
    if (!details || rejectReason.trim().length < 3) {
      setError('Please provide a rejection reason (at least 3 characters).')
      return
    }

    const confirmed = window.confirm(
      `Reject the rider application of ${details.user.firstName} ${details.user.lastName}?`,
    )

    if (!confirmed) return

    setReviewing(true)
    setError('')
    setMessage('')

    try {
     const response = await apiRequest<{ message: string }>(
      `/admin/riders/applications/${details.id}/reject`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          rejectionReason: rejectReason.trim(),
        }),
      },
      'internal',
    )

      setMessage(response.message || 'Rider application rejected.')
      setSelectedId('')
      setDetails(null)
      await loadApplications()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reject application.',
      )
    } finally {
      setReviewing(false)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2878E5]">
            MOVO / Administration
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#102A4C]">
            Rider Applications
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage rider registrations and application reviews.
          </p>
        </div>

        {message && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            <CheckCircle2 size={16} />
            {message}
            <button
              type="button"
              onClick={() => setMessage('')}
              aria-label="Dismiss message"
            >
              <X size={15} />
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {statusOptions.map((option) => {
          const Icon = option.icon

          const colors = {
            orange: 'bg-orange-50 text-orange-600 border-orange-100',
            green: 'bg-green-50 text-green-600 border-green-100',
            red: 'bg-red-50 text-red-600 border-red-100',
          }

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                setSelectedId('')
                setActiveStatus(option.value)
                setMessage('')
                setError('')
              }}
              className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#2878E5]/40 hover:shadow-md"
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${colors[option.color as keyof typeof colors]}`}
              >
                <Icon size={23} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-bold text-[#102A4C]">
                  {option.label}
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  {option.description}
                </span>
              </span>

              <ChevronRight
                size={19}
                className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#2878E5]"
              />
            </button>
          )
        })}
      </div>

      {error && !activeStatus && (
        <AlertMessage message={error} />
      )}

      {/* Application List Modal */}
      {activeStatus && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102A4C]/60 p-3 backdrop-blur-sm sm:p-6">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2878E5]">
                  MOVO / Rider Fleet
                </p>
                <h3 className="mt-1 text-lg font-bold text-[#102A4C]">
                  {statusOptions.find(
                    (item) => item.value === activeStatus,
                  )?.label}{' '}
                  Applications
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {applications.length} application(s)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void loadApplications()}
                  disabled={loading}
                  className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-50 disabled:opacity-50"
                  aria-label="Refresh applications"
                >
                  <RefreshCw
                    size={17}
                    className={loading ? 'animate-spin' : ''}
                  />
                </button>
                <button
                  type="button"
                  onClick={closeApplications}
                  disabled={Boolean(selectedId)}
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
                  aria-label="Close applications"
                >
                  <X size={21} />
                </button>
              </div>
            </div>

            {error && <AlertMessage message={error} />}

            <div className="min-h-0 flex-1 overflow-y-auto">
              {loading ? (
                <div className="p-12 text-center text-sm text-gray-500">
                  <RefreshCw
                    className="mx-auto mb-3 animate-spin text-[#2878E5]"
                    size={25}
                  />
                  Loading applications...
                </div>
              ) : applications.length === 0 ? (
                <div className="p-12 text-center">
                  <UserRound
                    className="mx-auto mb-3 text-gray-300"
                    size={38}
                  />
                  <p className="font-semibold text-gray-700">
                    No {activeStatus.toLowerCase()} applications
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    Applications will appear here when available.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {applications.map((application) => (
                    <button
                      key={application.id}
                      type="button"
                      onClick={() => setSelectedId(application.id)}
                      className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-blue-50/50 sm:px-6"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#102A4C] text-sm font-bold text-white">
                        {getInitials(
                          application.user.firstName,
                          application.user.lastName,
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-gray-900">
                          {application.user.firstName}{' '}
                          {application.user.lastName}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                          <Phone size={12} />
                          {application.user.phone}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                          <Clock size={12} />
                          {new Date(application.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          activeStatus === 'PENDING'
                            ? 'bg-orange-50 text-orange-700'
                            : activeStatus === 'APPROVED'
                              ? 'bg-green-50 text-green-700'
                              : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {activeStatus}
                      </span>

                      <ChevronRight
                        size={18}
                        className="shrink-0 text-gray-400"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 bg-gray-50 px-5 py-3 text-xs text-gray-500">
              Select an applicant to view their profile and documents.
            </div>
          </div>
        </div>
      )}

      {/* Application Details Modal */}
      {selectedId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#102A4C]/70 p-2 backdrop-blur-sm sm:p-5">
          <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-6">
              <button
                type="button"
                onClick={closeDetails}
                disabled={reviewing}
                className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <ArrowLeft size={17} />
                Back to applications
              </button>

              <button
                type="button"
                onClick={closeDetails}
                disabled={reviewing}
                aria-label="Close details"
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            {detailLoading || !details ? (
              <div className="p-16 text-center text-sm text-gray-500">
                <RefreshCw
                  className="mx-auto mb-3 animate-spin text-[#2878E5]"
                  size={28}
                />
                Loading rider details and documents...
              </div>
            ) : (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <div className="space-y-6 p-4 sm:p-6">
                    {error && <AlertMessage message={error} />}

                    {/* Rider Profile Header */}
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#102A4C] text-2xl font-bold text-white">
                        {getInitials(
                          details.user.firstName,
                          details.user.lastName,
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#2878E5]">
                          Rider Application
                        </p>
                        <h3 className="mt-1 text-xl font-bold text-[#102A4C] sm:text-2xl">
                          {details.user.firstName} {details.user.lastName}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Submitted{' '}
                          {new Date(details.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <StatusBadge status={details.applicationStatus} />
                    </div>

                    {/* Personal Information */}
                    <section>
                      <SectionTitle>Personal Information</SectionTitle>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <InfoItem
                          icon={<Phone size={16} />}
                          label="Phone"
                          value={details.user.phone}
                        />
                        <InfoItem
                          icon={<Mail size={16} />}
                          label="Email"
                          value={details.user.email}
                        />
                        <InfoItem
                          icon={<MapPin size={16} />}
                          label="Address"
                          value={details.address}
                        />
                        <InfoItem
                          icon={<UserRound size={16} />}
                          label="Driver's License Number"
                          value={details.driversLicenseNumber}
                        />
                      </div>
                    </section>

                    {/* Motorcycle Information */}
                    <section>
                      <SectionTitle>Motorcycle Information</SectionTitle>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <InfoItem
                          icon={<Bike size={16} />}
                          label="Make"
                          value={details.motorcycleMake}
                        />
                        <InfoItem
                          icon={<Bike size={16} />}
                          label="Model"
                          value={details.motorcycleModel}
                        />
                        <InfoItem
                          icon={<Bike size={16} />}
                          label="Color"
                          value={details.motorcycleColor}
                        />
                        <InfoItem
                          icon={<Bike size={16} />}
                          label="Plate Number"
                          value={details.plateNumber}
                        />
                      </div>
                    </section>

                    {/* Documents */}
                    <section>
                      <SectionTitle>Rider Photos & Documents</SectionTitle>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {documentTypes.map((type) => (
                          <div
                            key={type}
                            className={`overflow-hidden rounded-xl border ${
                              type === 'selfiePhoto'
                                ? 'border-[#2878E5]/40'
                                : 'border-gray-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-3">
                              <FileImage
                                size={16}
                                className="text-[#2878E5]"
                              />
                              <span className="text-xs font-semibold text-gray-700">
                                {documentLabels[type]}
                              </span>
                              {type === 'selfiePhoto' && (
                                <span className="ml-auto rounded-full bg-blue-50 px-2 py-1 text-[9px] font-bold text-blue-700">
                                  PROFILE
                                </span>
                              )}
                            </div>

                            {documents[type] ? (
                              <a
                                href={documents[type]}
                                target="_blank"
                                rel="noreferrer"
                                className="block bg-gray-50 p-2"
                              >
                                <img
                                  src={documents[type]}
                                  alt={documentLabels[type]}
                                  className="h-52 w-full rounded-lg object-contain"
                                />
                                <span className="mt-2 flex items-center justify-center gap-1 text-xs font-semibold text-[#2878E5]">
                                  <Eye size={14} />
                                  Open full image
                                </span>
                              </a>
                            ) : (
                              <div className="flex h-52 flex-col items-center justify-center gap-2 bg-gray-50 text-xs text-gray-400">
                                <FileImage size={25} />
                                {details.documents[type]
                                  ? documentErrors[type]
                                    ? 'Unable to load document'
                                    : 'Loading document...'
                                  : 'Document not submitted'}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </section>

                    {details.applicationStatus === 'REJECTED' &&
                      details.rejectionReason && (
                        <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                          <p className="text-xs font-bold text-red-700">
                            Rejection Reason
                          </p>
                          <p className="mt-1 text-sm text-red-800">
                            {details.rejectionReason}
                          </p>
                        </div>
                      )}
                  </div>
                </div>

                {/* Review Actions */}
                {details.applicationStatus === 'PENDING' && (
                  <div className="border-t border-gray-100 bg-gray-50 p-4 sm:px-6">
                    {showRejectForm && (
                      <div className="mb-4">
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Reason for rejection
                        </label>
                        <textarea
                          value={rejectReason}
                          onChange={(event) =>
                            setRejectReason(event.target.value)
                          }
                          rows={3}
                          minLength={3}
                          placeholder="Explain why this rider application is being rejected..."
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                        />
                      </div>
                    )}

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                      {showRejectForm ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setShowRejectForm(false)
                              setRejectReason('')
                              setError('')
                            }}
                            disabled={reviewing}
                            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                          >
                            Cancel
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleReject()}
                            disabled={
                              reviewing || rejectReason.trim().length < 3
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            <XCircle size={16} />
                            {reviewing ? 'Processing...' : 'Confirm Rejection'}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setShowRejectForm(true)}
                            disabled={reviewing}
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                          >
                            <XCircle size={16} />
                            Reject Application
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleApprove()}
                            disabled={reviewing}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            <CheckCircle2 size={16} />
                            {reviewing ? 'Processing...' : 'Approve Rider'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {details.applicationStatus !== 'PENDING' && (
                  <div className="border-t border-gray-100 bg-gray-50 px-5 py-3 text-center text-xs text-gray-500">
                    This application has already been reviewed. View-only mode.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

function AlertMessage({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 border-b border-red-100 bg-red-50 p-3 text-sm text-red-700">
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  )
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const styles = {
    PENDING: 'bg-orange-50 text-orange-700',
    APPROVED: 'bg-green-50 text-green-700',
    REJECTED: 'bg-red-50 text-red-700',
  }

  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h4 className="mb-3 border-b border-gray-100 pb-2 text-sm font-bold text-[#102A4C]">
      {children}
    </h4>
  )
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string | null | undefined
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 rounded-lg bg-gray-50 p-3">
      <span className="mt-0.5 shrink-0 text-gray-400">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-gray-400">{label}</p>
        <p className="mt-0.5 break-words text-sm font-semibold text-gray-800">
          {value || '—'}
        </p>
      </div>
    </div>
  )
}
