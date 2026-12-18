
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Loader2,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Server,
  ShieldCheck,
  Star,
  Trash2,
  Wifi,
  X,
  XCircle,
} from 'lucide-react'

import { apiRequest } from '../../../services/api'
import { useInternalAuth } from '../../../context/internal-auth/InternalAuthContext'
import { useToast } from '../../../components/ui/ToastProvider'

type EmailTab = 'accounts' | 'routing'

interface EmailProviderAccount {
  id: string
  name: string
  fromName: string
  fromEmail: string
  replyTo: string | null
  smtpHost: string
  smtpPort: number
  smtpUsername: string
  secure: boolean
  isActive: boolean
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

interface EmailRoute {
  id: string | null
  emailType: string
  label?: string
  description?: string
  providerAccountId: string
  isActive: boolean
  configured?: boolean
  registered?: boolean
  providerAccount: {
    id: string
    name: string
    fromName?: string
    fromEmail: string
    smtpHost?: string
    smtpPort?: number
    secure?: boolean
    isActive: boolean
    isDefault?: boolean
  } | null
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

interface SmtpAccountForm {
  name: string
  fromName: string
  fromEmail: string
  replyTo: string
  smtpHost: string
  smtpPort: string
  smtpUsername: string
  smtpPassword: string
  secure: boolean
  isActive: boolean
  isDefault: boolean
}

const EMPTY_ACCOUNT_FORM: SmtpAccountForm = {
  name: '',
  fromName: '',
  fromEmail: '',
  replyTo: '',
  smtpHost: '',
  smtpPort: '587',
  smtpUsername: '',
  smtpPassword: '',
  secure: false,
  isActive: true,
  isDefault: false,
}

const EMAIL_TYPE_LABELS: Record<string, string> = {
  CUSTOMER_WELCOME: 'Customer Welcome Email',
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '—'
  }

  return date.toLocaleString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function EmailSettingsPage() {
  const { user } = useInternalAuth()
  const { toast } = useToast()

  const isAdmin =
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'MOVO_ADMIN'

  const permissions = useMemo(
    () =>
      user?.movoEmployeeProfile?.permissions.map(
        (item) => item.permission.key,
      ) ?? [],
    [user],
  )

  const canView =
    isAdmin || permissions.includes('EMAIL_SETTINGS_VIEW')

  const canManage =
    isAdmin || permissions.includes('EMAIL_SETTINGS_MANAGE')

  const canTest =
    isAdmin || permissions.includes('EMAIL_SETTINGS_TEST')

  const [activeTab, setActiveTab] = useState<EmailTab>('accounts')

  const [accounts, setAccounts] = useState<EmailProviderAccount[]>([])
  const [routes, setRoutes] = useState<EmailRoute[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [accountModalOpen, setAccountModalOpen] = useState(false)
  const [editingAccount, setEditingAccount] =
    useState<EmailProviderAccount | null>(null)

  const [accountForm, setAccountForm] =
    useState<SmtpAccountForm>(EMPTY_ACCOUNT_FORM)

  const [testAccount, setTestAccount] =
    useState<EmailProviderAccount | null>(null)

  const [testRecipient, setTestRecipient] = useState('')

  const [verifyingId, setVerifyingId] = useState<string | null>(null)
  const [testingId, setTestingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [routeDrafts, setRouteDrafts] = useState<EmailRoute[]>([])
  const [routesDirty, setRoutesDirty] = useState(false)

  
  const loadConfiguration = useCallback(async () => {
    if (!canView) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      const [accountResponse, routeResponse] = await Promise.all([
        apiRequest<ApiResponse<EmailProviderAccount[]>>(
          '/admin/email-settings/',
          {},
          'internal',
        ),
        apiRequest<ApiResponse<EmailRoute[]>>(
          '/admin/email-settings/routes',
          {},
          'internal',
        ),
      ])

      setAccounts(accountResponse.data)
      setRoutes(routeResponse.data)
      setRouteDrafts(routeResponse.data)
      setRoutesDirty(false)
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Unable to load email configuration.'),
      )
    } finally {
      setLoading(false)
    }
  }, [canView, toast])

  useEffect(() => {
    void loadConfiguration()
  }, [loadConfiguration])

  
  function openCreateAccount() {
    setEditingAccount(null)
    setAccountForm({ ...EMPTY_ACCOUNT_FORM })
    setAccountModalOpen(true)
  }

  function openEditAccount(account: EmailProviderAccount) {
    setEditingAccount(account)

    setAccountForm({
      name: account.name,
      fromName: account.fromName,
      fromEmail: account.fromEmail,
      replyTo: account.replyTo ?? '',
      smtpHost: account.smtpHost,
      smtpPort: String(account.smtpPort),
      smtpUsername: account.smtpUsername,
      smtpPassword: '',
      secure: account.secure,
      isActive: account.isActive,
      isDefault: account.isDefault,
    })

    setAccountModalOpen(true)
  }

  function updateAccountForm<K extends keyof SmtpAccountForm>(
    key: K,
    value: SmtpAccountForm[K],
  ) {
    setAccountForm((current) => ({
      ...current,
      [key]: value,
    }))
  }

  async function saveAccount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!canManage) {
      toast.error('You do not have permission to manage SMTP accounts.')
      return
    }

    const port = Number(accountForm.smtpPort)

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      toast.error('SMTP port must be between 1 and 65535.')
      return
    }

    if (!editingAccount && !accountForm.smtpPassword) {
      toast.error('SMTP password is required for a new account.')
      return
    }

    if (accountForm.isDefault && !accountForm.isActive) {
      toast.error('An inactive SMTP account cannot be the default.')
      return
    }

    const payload: Record<string, unknown> = {
      name: accountForm.name.trim(),
      fromName: accountForm.fromName.trim(),
      fromEmail: accountForm.fromEmail.trim(),
      replyTo: accountForm.replyTo.trim() || null,
      smtpHost: accountForm.smtpHost.trim(),
      smtpPort: port,
      smtpUsername: accountForm.smtpUsername.trim(),
      secure: accountForm.secure,
      isActive: accountForm.isActive,
      isDefault: accountForm.isDefault,
    }

    if (accountForm.smtpPassword) {
      payload.smtpPassword = accountForm.smtpPassword
    }

    try {
      setSaving(true)

      if (editingAccount) {
        await apiRequest<ApiResponse<EmailProviderAccount>>(
          `/admin/email-settings/${editingAccount.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          'internal',
        )

        toast.success('SMTP account updated successfully.')
      } else {
        await apiRequest<ApiResponse<EmailProviderAccount>>(
          '/admin/email-settings/',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          'internal',
        )

        toast.success('SMTP account created successfully.')
      }

      setAccountModalOpen(false)
      setEditingAccount(null)
      setAccountForm({ ...EMPTY_ACCOUNT_FORM })

      await loadConfiguration()
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Unable to save SMTP account.'),
      )
    } finally {
      setSaving(false)
    }
  }


  async function toggleAccountStatus(account: EmailProviderAccount) {
    if (!canManage) return

    if (account.isDefault && account.isActive) {
      toast.warning('Set another default account before disabling this account.')
      return
    }

    try {
      await apiRequest<ApiResponse<EmailProviderAccount>>(
        `/admin/email-settings/${account.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            isActive: !account.isActive,
          }),
        },
        'internal',
      )

      toast.success(
        account.isActive
          ? 'SMTP account disabled.'
          : 'SMTP account enabled.',
      )

      await loadConfiguration()
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Unable to update SMTP account status.'),
      )
    }
  }

  async function setDefaultAccount(account: EmailProviderAccount) {
    if (!canManage) return

    if (!account.isActive) {
      toast.warning('Enable this SMTP account before setting it as default.')
      return
    }

    try {
      await apiRequest<ApiResponse<EmailProviderAccount>>(
        `/admin/email-settings/${account.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            isDefault: true,
          }),
        },
        'internal',
      )

      toast.success(`${account.name} is now the default SMTP account.`)
      await loadConfiguration()
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Unable to set default SMTP account.'),
      )
    }
  }

  async function verifyAccount(account: EmailProviderAccount) {
    if (!canTest) return

    try {
      setVerifyingId(account.id)

      const response = await apiRequest<ApiResponse<{ message: string }>>(
        `/admin/email-settings/${account.id}/verify`,
        {
          method: 'POST',
        },
        'internal',
      )

      toast.success(
        response.message || 'SMTP connection verified successfully.',
      )
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'SMTP connection verification failed.'),
      )
    } finally {
      setVerifyingId(null)
    }
  }

  function openTestEmail(account: EmailProviderAccount) {
    setTestAccount(account)
    setTestRecipient('')
  }

  async function sendTestEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!testAccount || !canTest) return

    const recipient = testRecipient.trim()

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      toast.error('Please enter a valid recipient email address.')
      return
    }

    try {
      setTestingId(testAccount.id)

      const response = await apiRequest<
        ApiResponse<{ sent: boolean; messageId: string | null }>
      >(
        `/admin/email-settings/${testAccount.id}/test`,
        {
          method: 'POST',
          body: JSON.stringify({ recipient }),
        },
        'internal',
      )

      if (response.data.sent) {
        toast.success(
          response.message || `Test email sent to ${recipient}.`,
        )
        setTestAccount(null)
        setTestRecipient('')
      } else {
        toast.error('The test email was not sent.')
      }
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Failed to send test email.'),
      )
    } finally {
      setTestingId(null)
    }
  }

  async function deleteAccount(account: EmailProviderAccount) {
    if (!canManage) return

    const confirmed = window.confirm(
      `Delete SMTP account "${account.name}"? This action cannot be undone.`,
    )

    if (!confirmed) return

    try {
      setDeletingId(account.id)

      await apiRequest<ApiResponse<{ id: string; deleted: boolean }>>(
        `/admin/email-settings/${account.id}`,
        {
          method: 'DELETE',
        },
        'internal',
      )

      toast.success('SMTP account deleted successfully.')
      await loadConfiguration()
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          'Unable to delete SMTP account. Check whether it is assigned to an email route.',
        ),
      )
    } finally {
      setDeletingId(null)
    }
  }


  function updateRoute(
    emailType: string,
    changes: Partial<Pick<EmailRoute, 'providerAccountId' | 'isActive'>>,
  ) {
    setRouteDrafts((current) =>
      current.map((route) =>
        route.emailType === emailType
          ? {
              ...route,
              ...changes,
              isActive: changes.providerAccountId === ''
                ? false
                : changes.isActive ?? route.isActive,
            }
          : route,
      ),
    )

    setRoutesDirty(true)
  }

  async function saveRoutes() {
    if (!canManage) return

     // Only submit registered routes with an assigned SMTP account.
    const routesToSave = routeDrafts.filter(
      (route) =>
        route.registered === true &&
        route.providerAccountId.trim() !== '',
    )

    if (routesToSave.length === 0) {
      toast.error('Please assign an SMTP account to at least one registered email route.')
      return
    }

    if (routesToSave.length > 50) {
      toast.error('A maximum of 50 email routes is allowed.')
      return
    }

    const invalidRoute = routesToSave.find((route) => {
      const account = accounts.find(
        (item) => item.id === route.providerAccountId,
      )

      return (
        route.emailType.trim().length < 2 ||
        route.emailType.trim().length > 100 ||
        !account ||
        !account.isActive
      )
    })

    if (invalidRoute) {
      toast.error(
        `Please assign an active SMTP account to ${invalidRoute.emailType}.`,
      )
      return
    }

    const duplicateTypes = new Set<string>()

    for (const route of routesToSave) {
      if (duplicateTypes.has(route.emailType)) {
        toast.error(`Duplicate email route: ${route.emailType}`)
        return
      }

      duplicateTypes.add(route.emailType)
    }

    try {
      setSaving(true)

      await apiRequest<ApiResponse<EmailRoute[]>>(
        '/admin/email-settings/routes',
        {
          method: 'PUT',
          body: JSON.stringify({
            routes: routesToSave.map((route) => ({
              emailType: route.emailType,
              providerAccountId: route.providerAccountId,
              isActive: route.isActive,
            })),
          }),
        },
        'internal',
      )

      const refreshedRoutes = await apiRequest<ApiResponse<EmailRoute[]>>(
        '/admin/email-settings/routes',
        {},
        'internal',
      )

      setRoutes(refreshedRoutes.data)
      setRouteDrafts(refreshedRoutes.data)
      setRoutesDirty(false)

      toast.success('Email routing configuration saved.')
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Unable to save email routing configuration.'),
      )
    } finally {
      setSaving(false)
    }
  }


  function resetRouteChanges() {
    setRouteDrafts(routes)
    setRoutesDirty(false)
  }


  void formatDate
  void getErrorMessage
  void EMPTY_ACCOUNT_FORM
  void EMAIL_TYPE_LABELS
  void AlertCircle
  void CheckCircle2
  void ChevronDown
  void CircleHelp
  void Loader2
  void Mail
  void Pencil
  void Plus
  void RefreshCw
  void Send
  void Server
  void ShieldCheck
  void Star
  void Trash2
  void Wifi
  void X
  void XCircle
  void apiRequest
  void toast
  void canView
  void canManage
  void canTest
  void activeTab
  void setActiveTab
  void accounts
  void setAccounts
  void routes
  void setRoutes
  void loading
  void setLoading
  void saving
  void setSaving
  void accountModalOpen
  void setAccountModalOpen
  void editingAccount
  void setEditingAccount
  void accountForm
  void setAccountForm
  void testAccount
  void setTestAccount
  void testRecipient
  void setTestRecipient
  void verifyingId
  void setVerifyingId
  void testingId
  void setTestingId
  void deletingId
  void setDeletingId
  void routeDrafts
  void setRouteDrafts
  void routesDirty
  void setRoutesDirty


  if (!canView) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3 text-red-700">
          <AlertCircle size={22} />
          <div>
            <h2 className="font-semibold">Access Restricted</h2>
            <p className="mt-1 text-sm">
              You do not have permission to view email configuration.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-orange-600">
            MOVO ADMIN
          </p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Email Configuration
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage SMTP providers and configure outgoing email delivery.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadConfiguration()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">SMTP Accounts</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {accounts.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Server size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Accounts</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {accounts.filter((account) => account.isActive).length}
              </p>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Email Routes</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {routes.filter((route) => route.isActive).length}
              </p>
            </div>
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Mail size={23} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-gray-200">
        <button
          type="button"
          onClick={() => setActiveTab('accounts')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'accounts'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Server size={17} />
          SMTP Accounts
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('routing')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === 'routing'
              ? 'border-orange-500 text-orange-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          <Mail size={17} />
          Email Routing
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white py-20 text-gray-500">
          <Loader2 className="animate-spin" size={22} />
          Loading email configuration...
        </div>
      ) : (
        <>
          {activeTab === 'accounts' && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    SMTP Provider Accounts
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage the mail servers used by MOVO.
                  </p>
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={openCreateAccount}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#102A4C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#183d68]"
                  >
                    <Plus size={17} />
                    Add SMTP Account
                  </button>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                {accounts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                    <Server size={30} className="text-gray-400" />
                    <h3 className="mt-4 font-semibold text-gray-800">
                      No SMTP accounts configured
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Add an SMTP provider to enable outgoing emails.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left text-sm">
                      <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                        <tr>
                          <th className="px-5 py-3 font-semibold">Account</th>
                          <th className="px-5 py-3 font-semibold">SMTP Server</th>
                          <th className="px-5 py-3 font-semibold">Sender</th>
                          <th className="px-5 py-3 font-semibold">Status</th>
                          <th className="px-5 py-3 font-semibold">Default</th>
                          <th className="px-5 py-3 text-right font-semibold">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {accounts.map((account) => (
                          <tr key={account.id} className="transition hover:bg-gray-50/70">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-gray-900">
                                {account.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {account.smtpUsername}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <p className="font-medium text-gray-800">
                                {account.smtpHost}:{account.smtpPort}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {account.secure ? 'Secure TLS' : 'Standard connection'}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              <p className="font-medium text-gray-800">
                                {account.fromName}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {account.fromEmail}
                              </p>
                            </td>

                            <td className="px-5 py-4">
                              {account.isActive ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                                  <CheckCircle2 size={14} />
                                  Active
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
                                  <XCircle size={14} />
                                  Inactive
                                </span>
                              )}
                            </td>

                            <td className="px-5 py-4">
                              {account.isDefault ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                                  <Star size={14} />
                                  Default
                                </span>
                              ) : (
                                <span className="text-xs text-gray-400">—</span>
                              )}
                            </td>

                            <td className="px-5 py-4">
                              <div className="flex justify-end gap-2">
                                {canTest && (
                                  <>
                                    <button
                                      type="button"
                                      title="Verify connection"
                                      onClick={() => void verifyAccount(account)}
                                      disabled={verifyingId === account.id || !account.isActive}
                                      className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-40"
                                    >
                                      {verifyingId === account.id ? (
                                        <Loader2 size={16} className="animate-spin" />
                                      ) : (
                                        <Wifi size={16} />
                                      )}
                                    </button>

                                    <button
                                      type="button"
                                      title="Send test email"
                                      onClick={() => openTestEmail(account)}
                                      disabled={!account.isActive || testingId === account.id}
                                      className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-40"
                                    >
                                      <Send size={16} />
                                    </button>
                                  </>
                                )}

                                {canManage && (
                                  <>
                                    {!account.isDefault && account.isActive && (
                                      <button
                                        type="button"
                                        title="Set as default"
                                        onClick={() => void setDefaultAccount(account)}
                                        className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-orange-50 hover:text-orange-700"
                                      >
                                        <Star size={16} />
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      title="Edit account"
                                      onClick={() => openEditAccount(account)}
                                      className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                                    >
                                      <Pencil size={16} />
                                    </button>

                                    <button
                                      type="button"
                                      title={account.isActive ? 'Disable account' : 'Enable account'}
                                      onClick={() => void toggleAccountStatus(account)}
                                      disabled={account.isDefault && account.isActive}
                                      className="rounded-lg border border-gray-200 px-2.5 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-40"
                                    >
                                      {account.isActive ? 'Disable' : 'Enable'}
                                    </button>

                                    <button
                                      type="button"
                                      title="Delete account"
                                      onClick={() => void deleteAccount(account)}
                                      disabled={deletingId === account.id}
                                      className="rounded-lg border border-gray-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                                    >
                                      {deletingId === account.id ? (
                                        <Loader2 size={16} className="animate-spin" />
                                      ) : (
                                        <Trash2 size={16} />
                                      )}
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'routing' && (
            <div className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Email Routing Configuration
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Choose which SMTP account handles each email type.
                  </p>
                </div>

                {canManage && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={resetRouteChanges}
                      disabled={!routesDirty || saving}
                      className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Discard Changes
                    </button>

                    <button
                      type="button"
                      onClick={() => void saveRoutes()}
                      disabled={!routesDirty || saving}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#102A4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#183d68] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {saving ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      Save Routing
                    </button>
                  </div>
                )}
              </div>

              {!canManage && (
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
                  <ShieldCheck size={16} className="mr-2 inline" />
                  You have read-only access to email routing.
                </div>
              )}

              {routesDirty && (
                <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-800">
                  <AlertCircle size={17} className="mr-2 inline" />
                  You have unsaved routing changes.
                </div>
              )}

              <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                {routeDrafts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                    <Mail size={30} className="text-gray-400" />
                    <h3 className="mt-4 font-semibold text-gray-800">
                      No email routes configured
                    </h3>
                    <p className="mt-1 max-w-md text-sm text-gray-500">
                      No existing email types were returned by the backend.
                      Email routing can be configured once email types are registered.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-sm">
                      <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                        <tr>
                          <th className="px-5 py-3 font-semibold">Email Type</th>
                          <th className="px-5 py-3 font-semibold">SMTP Account</th>
                          <th className="px-5 py-3 font-semibold">Sender</th>
                          <th className="px-5 py-3 font-semibold">Route Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {routeDrafts.map((route) => {
                          const selectedAccount = accounts.find(
                            (account) =>
                              account.id === route.providerAccountId,
                          )

                          const activeAccounts = accounts.filter(
                            (account) => account.isActive,
                          )

                          return (
                            <tr
                                key={route.emailType}
                                className="transition hover:bg-gray-50/70"
                              >
                              <td className="px-5 py-4">
                                <p className="font-semibold text-gray-900">
                                 {route.label ||
                                    EMAIL_TYPE_LABELS[route.emailType] ||
                                    route.emailType.replace(/_/g, ' ')}
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                  {route.emailType}
                                </p>
                              </td>

                              <td className="px-5 py-4">
                                {canManage ? (
                                  <select
                                  value={route.providerAccountId}
                                  onChange={(event) =>
                                    updateRoute(route.emailType, {
                                      providerAccountId: event.target.value,
                                    })
                                  }
                                  disabled={activeAccounts.length === 0}
                                  className="w-full max-w-xs rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500 disabled:bg-gray-100"
                                >
                                  <option value="">Select SMTP account</option>

                                  {accounts
                                    .filter(
                                      (account) =>
                                        account.isActive ||
                                        account.id === route.providerAccountId,
                                    )
                                    .map((account) => (
                                      <option
                                        key={account.id}
                                        value={account.id}
                                        disabled={!account.isActive}
                                      >
                                        {account.name}
                                        {!account.isActive ? ' (Inactive)' : ''}
                                      </option>
                                    ))}
                                </select>
                                ) : (
                                  <p className="font-medium text-gray-800">
                                   {selectedAccount?.name ||
                                      route.providerAccount?.name ||
                                      'Not configured'}
                                  </p>
                                )}
                              </td>

                              <td className="px-5 py-4">
                                {selectedAccount || route.providerAccount ? (
                                  <>
                                    <p className="font-medium text-gray-800">
                                      {selectedAccount?.fromEmail ||
                                        route.providerAccount?.fromEmail ||
                                        'Not configured'}
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                      {selectedAccount?.smtpHost ||
                                        route.providerAccount?.smtpHost ||
                                        ''}
                                    </p>
                                  </>
                                ) : (
                                  <span className="text-sm text-gray-400">
                                    Not configured
                                  </span>
                                )}
                              </td>

                              <td className="px-5 py-4">
                                {!route.providerAccountId ? (
                                  <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                                    Not Configured
                                  </span>
                                ) : canManage ? (
                                  <label className="inline-flex cursor-pointer items-center gap-3">
                                    <input
                                      type="checkbox"
                                      checked={route.isActive}
                                      disabled={!selectedAccount?.isActive}
                                      onChange={(event) =>
                                        updateRoute(route.emailType, {
                                          isActive: event.target.checked,
                                        })
                                      }
                                      className="h-4 w-4 rounded border-gray-300 accent-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    <span
                                      className={`text-xs font-semibold ${
                                        route.isActive
                                          ? 'text-green-700'
                                          : 'text-gray-500'
                                      }`}
                                    >
                                      {route.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                  </label>
                                ) : route.isActive ? (
                                  <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                                    Active
                                  </span>
                                ) : (
                                  <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
                                    Inactive
                                  </span>
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                <div className="flex items-start gap-3">
                  <CircleHelp
                    size={19}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />
                  <div>
                    <p className="text-sm font-semibold text-blue-900">
                      How email routing works
                    </p>
                    <p className="mt-1 text-sm leading-6 text-blue-800">
                      Each active email route uses its assigned active SMTP
                      account. If a route is inactive, the backend will not
                      send that email through this configuration. Changes
                      take effect after saving.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

{accountModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
      <div className="flex items-center justify-between border-b p-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            {editingAccount ? 'Edit SMTP Account' : 'Add SMTP Account'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Configure the outgoing email server.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAccountModalOpen(false)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={(event) => void saveAccount(event)} className="space-y-5 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Account Name
            </label>
            <input
              required
              minLength={2}
              maxLength={100}
              value={accountForm.name}
              onChange={(event) => updateAccountForm('name', event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Primary SMTP"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Sender Name
            </label>
            <input
              required
              maxLength={150}
              value={accountForm.fromName}
              onChange={(event) => updateAccountForm('fromName', event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="MOVO"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Sender Email
            </label>
            <input
              required
              type="email"
              maxLength={254}
              value={accountForm.fromEmail}
              onChange={(event) => updateAccountForm('fromEmail', event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="noreply@example.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Reply-To Email
            </label>
            <input
              type="email"
              value={accountForm.replyTo}
              onChange={(event) => updateAccountForm('replyTo', event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="support@example.com"
            />
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-900">
            SMTP Server Details
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                SMTP Host
              </label>
              <input
                required
                value={accountForm.smtpHost}
                onChange={(event) => updateAccountForm('smtpHost', event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="smtp.example.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                SMTP Port
              </label>
              <input
                required
                type="number"
                min={1}
                max={65535}
                step={1}
                value={accountForm.smtpPort}
                onChange={(event) => updateAccountForm('smtpPort', event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="587"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                SMTP Username
              </label>
              <input
                required
                maxLength={255}
                value={accountForm.smtpUsername}
                onChange={(event) => updateAccountForm('smtpUsername', event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="username@example.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                SMTP Password
              </label>
              <input
                type="password"
                maxLength={2048}
                required={!editingAccount}
                autoComplete="new-password"
                value={accountForm.smtpPassword}
                onChange={(event) => updateAccountForm('smtpPassword', event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder={editingAccount ? 'Leave blank to keep current password' : 'SMTP password'}
              />
              {editingAccount && (
                <p className="mt-1 text-xs text-slate-500">
                  Leave blank if you do not want to change the existing password.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-lg bg-slate-50 p-4">
          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={accountForm.secure}
              onChange={(event) => updateAccountForm('secure', event.target.checked)}
              className="h-4 w-4"
            />
            Use secure SMTP connection (TLS/SSL)
          </label>

          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={accountForm.isActive}
              onChange={(event) => {
                const isActive = event.target.checked
                updateAccountForm('isActive', isActive)
                if (!isActive) updateAccountForm('isDefault', false)
              }}
              className="h-4 w-4"
            />
            Enable this SMTP account
          </label>

          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={accountForm.isDefault}
              disabled={!accountForm.isActive}
              onChange={(event) => updateAccountForm('isDefault', event.target.checked)}
              className="h-4 w-4"
            />
            Set as default SMTP account
          </label>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
          <ShieldCheck size={16} className="mt-0.5 shrink-0" />
          SMTP passwords are encrypted by the backend and are not returned in account details.
        </div>

        <div className="flex justify-end gap-3 border-t pt-4">
          <button
            type="button"
            onClick={() => setAccountModalOpen(false)}
            disabled={saving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving ? 'Saving...' : editingAccount ? 'Save Changes' : 'Create Account'}
          </button>
        </div>
      </form>
    </div>
  </div>
)}


{testAccount !== null && (() => {
  const account = testAccount
  return (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
    <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
      <div className="flex items-center justify-between border-b p-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Send Test Email</h2>
          <p className="mt-1 text-sm text-slate-500">
            Verify that this SMTP account can send emails.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTestAccount(null)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={(event) => void sendTestEmail(event)} className="space-y-4 p-5">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            SMTP Account
          </p>
          <p className="mt-1 font-medium text-slate-900">{account?.name}</p>
          <p className="text-sm text-slate-500">{account?.fromEmail}</p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Recipient Email
          </label>
          <input
            type="email"
            required
            autoFocus
            value={testRecipient}
            onChange={(event) => setTestRecipient(event.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="your-email@example.com"
          />
          <p className="mt-1 text-xs text-slate-500">
            A test message will be sent to this email address.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t pt-4">
          <button
            type="button"
            onClick={() => setTestAccount(null)}
            disabled={testingId === account?.id}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={testingId === account?.id}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {testingId === account?.id ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
            {testingId === account?.id ? 'Sending...' : 'Send Test Email'}
          </button>
        </div>
      </form>
    </div>
    </div>
  )
})()}

        </>
      )}
    </div>
  )

}
