
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  BriefcaseBusiness,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { apiRequest } from '../../services/api'

interface InvitationDetails {
  firstName: string
  lastName: string
  email: string | null
  employeeCode: string
  position: string
  department: string | null
  expiresAt: string
}

interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export default function MovoEmployeeInvitationPage() {
  const { token } = useParams<{ token: string }>()

  const [invitation, setInvitation] =
    useState<InvitationDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [accepted, setAccepted] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadInvitation() {
      if (!token) {
        setError('Invalid invitation link.')
        setLoading(false)
        return
      }

      try {
        const response = await apiRequest<
          ApiResponse<InvitationDetails>
        >(
          `/internal/auth/invitation/${encodeURIComponent(token)}`,
        )

        if (!cancelled) {
          setInvitation(response.data)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to validate invitation.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadInvitation()

    return () => {
      cancelled = true
    }
  }, [token])

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ) {
    e.preventDefault()
    setError('')

    if (password.length < 8 || password.length > 72) {
      setError('Password must be between 8 and 72 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!token) {
      setError('Invalid invitation link.')
      return
    }

    setSubmitting(true)

    try {
      await apiRequest<ApiResponse<{ message: string }>>(
        `/internal/auth/invitation/${encodeURIComponent(token)}/accept`,
        {
          method: 'POST',
          body: JSON.stringify({
            password,
            confirmPassword,
          }),
        },
      )

      setAccepted(true)
      setPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to activate employee account.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC] px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          to="/admin/login"
          className="mb-8 flex items-center justify-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#102A4C] shadow-lg">
            <BriefcaseBusiness className="h-6 w-6 text-white" />
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-[#102A4C]">
            MOVO
          </span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-blue-950/[0.04] sm:p-9">
          {loading ? (
            <div className="py-10 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-[#2878E5]" />
              <p className="mt-4 text-sm text-slate-500">
                Validating your invitation...
              </p>
            </div>
          ) : accepted ? (
            <div className="py-5 text-center">
              <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />

              <h1 className="mt-5 text-2xl font-extrabold text-[#102A4C]">
                Account Activated!
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Your MOVO employee account is now active.
                You can sign in using your registered email
                or mobile number and your new password.
              </p>

              <Link
                to="/admin/login"
                className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-[#102A4C] px-5 py-3 font-bold text-white transition hover:bg-[#183D68]"
              >
                Go to Employee Login
              </Link>
            </div>
          ) : !invitation ? (
            <div className="py-5 text-center">
              <ShieldCheck className="mx-auto h-14 w-14 text-red-400" />

              <h1 className="mt-5 text-xl font-extrabold text-[#102A4C]">
                Invitation Unavailable
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                This invitation is invalid, expired, revoked,
                or has already been used. Please contact your
                MOVO administrator for assistance.
              </p>

              {error && (
                <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <Link
                to="/admin/login"
                className="mt-6 inline-flex font-semibold text-[#2878E5] hover:underline"
              >
                Return to Employee Login
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
                  <ShieldCheck className="h-7 w-7 text-[#2878E5]" />
                </div>

                <h1 className="mt-5 text-2xl font-extrabold text-[#102A4C]">
                  You're Invited!
                </h1>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  You've been invited to join the MOVO
                  internal team.
                </p>
              </div>

              <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="font-bold text-[#102A4C]">
                  {invitation.firstName} {invitation.lastName}
                </p>

                {invitation.email && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <Mail className="h-4 w-4" />
                    {invitation.email}
                  </p>
                )}

                <p className="mt-3 text-sm text-slate-600">
                  Employee Code: {invitation.employeeCode}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  Position: {invitation.position.replaceAll('_', ' ')}
                </p>

                {invitation.department && (
                  <p className="mt-1 text-sm text-slate-600">
                    Department: {invitation.department}
                  </p>
                )}

                <p className="mt-3 text-xs text-slate-400">
                  Invitation expires:{' '}
                  {new Date(invitation.expiresAt).toLocaleString()}
                </p>
              </div>

              <div className="mb-6">
                <h2 className="font-bold text-[#102A4C]">
                  Set Your Password
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Create a password to activate your MOVO employee account.
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#102A4C]">
                    Password
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create your password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                      className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-12 outline-none transition focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#102A4C]">
                    Confirm Password
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                      className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-12 outline-none transition focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-500">
                  Password must be between 8 and 72 characters.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#102A4C] px-5 py-3.5 font-bold text-white transition hover:bg-[#183D68] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? 'Activating Account...'
                    : 'Accept Invitation & Activate Account'}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} MOVO. All rights reserved.
        </p>
      </div>
    </div>
  )
}
