
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  Save,
  Loader2,
  Store,
} from 'lucide-react'
import { useAuth } from '../../context/auth/AuthContext'

export default function MyAccountPage() {
  const { user, loading, updateUser } = useAuth()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [initialized, setInitialized] = useState(false)

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Load the authenticated customer's profile into the form.
  if (user && !initialized) {
    setFirstName(user.firstName)
    setLastName(user.lastName)
    setEmail(user.email || '')
    setPhone(user.phone)
    setInitialized(true)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMessage('')
    setError('')
    setSaving(true)

    try {
      const token = localStorage.getItem('bayandrop_token')

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/me`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            phone,
          }),
        },
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to update profile')
      }

      updateUser(result.data.user)
      setMessage('Your profile has been updated successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading your account...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <h1 className="text-xl font-bold">Please login first</h1>
        <Link to="/login" className="mt-4 text-blue-700 font-semibold">
          Go to Login
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-5xl px-4 py-10">

        <div className="mb-8">
          <Link to="/" className="text-sm text-blue-700 hover:underline">
            ← Back to Marketplace
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            My Account
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your MOVO GO account and marketplace activities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

          {/* Account Sidebar */}
          <aside className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                <UserRound size={38} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-gray-900">
                {user.firstName} {user.lastName}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Customer Account
              </p>

              <span className="mt-3 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                {user.status}
              </span>
            </div>

            <hr className="my-6 border-gray-100" />

            <nav className="space-y-3 text-sm">
              <div className="rounded-lg bg-blue-50 px-4 py-3 font-semibold text-blue-700">
                My Profile
              </div>

              <Link
                to="/account/orders"
                className="block rounded-lg px-4 py-3 text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
              >
                My Orders
              </Link>

              <Link
                to="/account/addresses"
                className="block rounded-lg px-4 py-3 text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
                >
                My Addresses
                </Link>
                {user.role === 'CUSTOMER' && (
                  <Link
                    to={
                      user.merchant?.isVerified
                        ? '/merchant/dashboard'
                        : '/merchant/apply'
                    }
                    className="flex items-center gap-3 rounded-lg px-4 py-3 font-semibold text-[#102A4C] transition hover:bg-[#F5F8FC]"
                  >
                    <Store size={18} />

                    {user.merchant?.isVerified
                      ? 'Merchant Dashboard'
                      : user.merchant?.applicationStatus === 'PENDING'
                        ? 'Application Pending'
                        : user.merchant?.applicationStatus === 'REJECTED'
                          ? 'Resubmit Application'
                          : 'Become a Merchant'}
                  </Link>
                )}
            </nav>
          </aside>

          {/* Profile Form */}
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:col-span-2">
            <h2 className="text-xl font-bold text-gray-900">
              Personal Information
            </h2>

            <p className="mt-1 mb-6 text-sm text-gray-500">
              Update your personal information below.
            </p>

            {message && (
              <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {message}
              </div>
            )}

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    First Name
                  </label>
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={50}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Last Name
                  </label>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={50}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Mail size={16} /> Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Phone size={16} /> Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  minLength={10}
                  maxLength={20}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <CalendarDays size={15} />
                Member since {new Date(user.createdAt).toLocaleDateString()}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60 sm:w-auto"
              >
                {saving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
