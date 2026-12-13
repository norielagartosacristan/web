
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  Lock,
  Phone,
  Store,
  ShieldCheck,
} from 'lucide-react'

import { useAuth } from '../../context/auth/AuthContext'
import { apiRequest } from '../../services/api'

interface StaffStoresResponse {
  success: boolean
  data: {
    stores: {
      membershipId: string
      store: {
        id: string
        name: string
      }
      permissions: string[]
    }[]
    total: number
  }
}

export default function MerchantLoginPage() {
  const { login, logout } = useAuth()
  const navigate = useNavigate()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const loggedInUser = await login(identifier, password)

      if (loggedInUser.mustChangePassword) {
        navigate('/change-password', { replace: true })
        return
      }

      // Merchant Owner takes priority when the account has both accesses.
      if (
        loggedInUser.role === 'MERCHANT' ||
        loggedInUser.merchant?.isVerified
      ) {
        navigate('/merchant/dashboard', { replace: true })
        return
      }

      // Store Staff accounts use CUSTOMER as their global UserRole.
      if (loggedInUser.role === 'CUSTOMER') {
        const response = await apiRequest<StaffStoresResponse>(
          '/staff/me/stores',
        )
        console.log('MERCHANT PORTAL LOGIN USER:', loggedInUser)
        console.log('STAFF STORES RESPONSE:', response)

        if (response.data.stores.length > 0) {
          navigate('/staff', { replace: true })
          return
        }
      }

      // This portal is only for verified owners and active store staff.
      logout()
      setError(
        'This account does not have active Merchant Owner or Store Staff access.',
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in to the Merchant Portal.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC] px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#102A4C] shadow-lg">
            <Store className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-[#102A4C]">
            MOVO <span className="text-[#FF9F43]">GO</span>
          </span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-blue-950/[0.04] sm:p-9">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
            <ShieldCheck className="h-6 w-6 text-[#2878E5]" />
          </div>

          <h1 className="text-2xl font-extrabold text-[#102A4C]">
            Business Portal
          </h1>
          <p className="mb-7 mt-2 text-sm leading-relaxed text-slate-500">
            Sign in to manage your store or access your assigned staff
            workspace.
          </p>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#102A4C]">
                Email or Mobile Number
              </label>

              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your registered email or phone"
                  required
                  autoComplete="username"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none transition focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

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
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-12 outline-none transition focus:border-[#2878E5] focus:ring-4 focus:ring-blue-50"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#102A4C]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#102A4C] py-3.5 font-bold text-white transition hover:bg-[#183858] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Verifying access...' : 'Sign In to Portal'}
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-[#F5F8FC] p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#2878E5]" />
              <p className="text-xs leading-relaxed text-slate-500">
                Authorized access for verified Merchant Owners and active
                Store Staff members only.
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <p className="text-sm text-slate-500">
              Looking to order from MOVO GO?
            </p>
            <Link
              to="/login"
              className="mt-2 inline-block text-sm font-bold text-[#2878E5] hover:underline"
            >
              Go to Customer Login
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          MOVO GO Business & Staff Portal
        </p>
      </div>
    </div>
  )
}
