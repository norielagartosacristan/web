
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Store,
  Phone,
  Mail,
  MapPin,
  Loader2,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowLeft,
} from 'lucide-react'
import { useAuth } from '../../context/auth/AuthContext'
import { apiRequest } from '../../services/api'

interface MerchantApplicationResponse {
  success: boolean
  message: string
  data: {
    merchant: {
      id: string
      businessName: string
      businessPhone: string | null
      businessEmail: string | null
      businessAddress: string
      applicationStatus: 'PENDING' | 'APPROVED' | 'REJECTED'
      isVerified: boolean
      rejectionReason: string | null
    }
  }
}

export default function MerchantApplicationPage() {
  const { user } = useAuth()

  const [businessName, setBusinessName] = useState('')
  const [businessPhone, setBusinessPhone] = useState('')
  const [businessEmail, setBusinessEmail] = useState('')
  const [businessAddress, setBusinessAddress] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const merchant = user?.merchant

  useEffect(() => {
    if (!merchant) return

    setBusinessName(merchant.businessName)
  }, [merchant])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response =
        await apiRequest<MerchantApplicationResponse>(
          '/auth/merchant-application',
          {
            method: 'POST',
            body: JSON.stringify({
              businessName,
              businessPhone,
              businessEmail,
              businessAddress,
            }),
          },
        )

      setMessage(response.message)

      window.location.reload()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to submit merchant application',
      )
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Link to="/login" className="font-semibold text-[#2878E5]">
          Please login first
        </Link>
      </div>
    )
  }

  const isPending = merchant?.applicationStatus === 'PENDING'
  const isApproved = merchant?.isVerified === true
  const isRejected = merchant?.applicationStatus === 'REJECTED'

  return (
    <div className="min-h-screen bg-[#F5F8FC]">
      <div className="mx-auto max-w-3xl px-4 py-10">

        <Link
          to="/account"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2878E5] hover:underline"
        >
          <ArrowLeft size={17} />
          Back to My Account
        </Link>

        <div className="mb-8">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#102A4C] text-white">
            <Store size={28} />
          </div>

          <h1 className="text-3xl font-bold text-[#102A4C]">
            Become a MOVO GO Merchant
          </h1>

          <p className="mt-2 text-gray-600">
            Register your business and start selling through MOVO GO.
          </p>
        </div>

        {isApproved ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <CheckCircle2 className="mb-4 text-green-600" size={42} />

            <h2 className="text-xl font-bold text-[#102A4C]">
              Your Merchant Account is Approved!
            </h2>

            <p className="mt-2 text-gray-600">
              Your business has been verified. You can now manage your
              merchant account.
            </p>

            <Link
              to="/merchant/dashboard"
              className="mt-6 inline-flex rounded-lg bg-[#2878E5] px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Go to Merchant Dashboard
            </Link>
          </div>
        ) : isPending ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <Clock className="mb-4 text-[#FF9F43]" size={42} />

            <h2 className="text-xl font-bold text-[#102A4C]">
              Application Under Review
            </h2>

            <p className="mt-2 text-gray-600">
              Your merchant application has been submitted successfully.
              Please wait for the Admin to review your application.
            </p>

            <div className="mt-5 rounded-lg bg-[#FFF4E8] p-4 text-sm text-[#102A4C]">
              Status: <strong>PENDING</strong>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

            {isRejected && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-red-700">
                  <AlertCircle size={19} />
                  Application Rejected
                </div>

                <p className="mt-2 text-sm text-red-700">
                  {merchant?.rejectionReason || 'Please review your business information and submit again.'}
                </p>
              </div>
            )}

            <h2 className="mb-2 text-xl font-bold text-[#102A4C]">
              Business Information
            </h2>

            <p className="mb-6 text-sm text-gray-500">
              Provide accurate information about your business.
            </p>

            {error && (
              <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Business Name *
                </label>

                <div className="relative">
                  <Store className="absolute left-3 top-3.5 text-gray-400" size={18} />

                  <input
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="Enter your business name"
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Business Phone
                </label>

                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 text-gray-400" size={18} />

                  <input
                    type="tel"
                    value={businessPhone}
                    onChange={(e) => setBusinessPhone(e.target.value)}
                    minLength={10}
                    maxLength={20}
                    placeholder="09XXXXXXXXX"
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Business Email
                </label>

                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />

                  <input
                    type="email"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    placeholder="business@example.com"
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Business Address *
                </label>

                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 text-gray-400" size={18} />

                  <textarea
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    required
                    minLength={5}
                    maxLength={255}
                    rows={3}
                    placeholder="Street, Barangay, Municipality, Province"
                    className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-[#F5F8FC] p-4 text-sm text-gray-600">
                Your application will be reviewed by the MOVO GO
                administration team. Merchant access will only be
                activated after approval.
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2878E5] px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Merchant Application'
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
