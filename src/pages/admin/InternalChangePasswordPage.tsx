
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { LockKeyhole, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { useInternalAuth } from '../../context/internal-auth/InternalAuthContext'

export default function InternalChangePasswordPage() {
  const { user, changePassword, logout } = useInternalAuth()
  const navigate = useNavigate()

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (newPassword.length < 8 || newPassword.length > 72) {
      setError('Password must be between 8 and 72 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.')
      return
    }

    if (currentPassword === newPassword) {
      setError('New password must be different from current password.')
      return
    }

    setLoading(true)

    try {
      await changePassword(
        currentPassword,
        newPassword,
        confirmPassword,
      )

      setSuccess('Your password has been changed successfully.')

      setTimeout(() => {
        navigate('/admin/dashboard', { replace: true })
      }, 1000)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to change password.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#102A4C]">
            <ShieldCheck className="h-9 w-9 text-white" />
          </div>

          <h1 className="text-2xl font-extrabold text-[#102A4C]">
            Change Your Password
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Welcome, {user?.firstName || 'MOVO Employee'}. Please create a new password
            before accessing the MOVO Administration Portal.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5">
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Current Temporary Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  className="w-full rounded-lg border border-slate-300 py-3 pl-11 pr-4 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                New Password
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Confirm New Password
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                placeholder="Re-enter new password"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={showPasswords}
                onChange={(e) => setShowPasswords(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Show passwords
              <Eye className="h-4 w-4" />
              <EyeOff className="h-4 w-4" />
            </label>

            <button
              type="submit"
              disabled={loading || Boolean(success)}
              className="w-full rounded-lg bg-[#102A4C] py-3.5 font-semibold text-white transition hover:bg-[#183C68] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/admin/login', { replace: true })
            }}
            className="mt-5 w-full text-center text-sm text-slate-500 hover:text-slate-800"
          >
            Logout
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          MOVO · Secure Internal Access
        </p>
      </div>
    </div>
  )
}
