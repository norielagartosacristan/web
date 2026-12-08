
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Store, ArrowLeft } from 'lucide-react'
import { useAuth } from '../../context/auth/AuthContext'

export default function MerchantRegisterPage() {
  const { registerMerchant, logout } = useAuth()

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    businessName: '',
    businessPhone: '',
    businessEmail: '',
    businessAddress: '',
    password: '',
    confirmPassword: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      await registerMerchant({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        businessName: form.businessName.trim(),
        businessPhone: form.businessPhone.trim(),
        businessEmail: form.businessEmail.trim(),
        businessAddress: form.businessAddress.trim(),
      })

      // Do not retain a merchant session before admin approval.
      logout()
      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Merchant registration failed.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
            <Store className="h-8 w-8 text-orange-600" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Application Submitted!
          </h1>

          <p className="mt-3 text-gray-600">
            Thank you for applying to become a BayanDrop merchant.
            Your application is now pending admin verification.
          </p>

          <p className="mt-3 text-sm text-gray-500">
            You can log in to your merchant account after your application
            has been approved.
          </p>

          <Link
            to="/login"
            className="mt-7 inline-flex w-full items-center justify-center rounded-lg bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700"
          >
            Go to Login
          </Link>

          <Link
            to="/"
            className="mt-4 inline-block text-sm font-medium text-gray-500 hover:text-orange-600"
          >
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2"
        >
          <Store className="h-9 w-9 text-orange-600" />
          <span className="text-2xl font-bold text-gray-900">
            Bayan<span className="text-orange-600">Drop</span>
          </span>
        </Link>

        <div className="rounded-2xl border border-gray-100 bg-white p-7 shadow-sm sm:p-9">
          <Link
            to="/register"
            className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Customer registration
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Become a Merchant
          </h1>

          <p className="mb-7 mt-2 text-gray-500">
            Register your local business and start selling on BayanDrop.
          </p>

          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            <section>
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Personal Information
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="First Name">
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={50}
                    placeholder="First name"
                    className={inputClass}
                  />
                </Field>

                <Field label="Last Name">
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={50}
                    placeholder="Last name"
                    className={inputClass}
                  />
                </Field>
              </div>

              <div className="mt-4 space-y-4">
                <Field label="Email Address (Optional)">
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </Field>

                <Field label="Mobile Number">
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    minLength={10}
                    maxLength={20}
                    placeholder="09XXXXXXXXX"
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Business Information
              </h2>

              <div className="space-y-4">
                <Field label="Business Name">
                  <input
                    name="businessName"
                    value={form.businessName}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="Your store or business name"
                    className={inputClass}
                  />
                </Field>

                <Field label="Business Phone (Optional)">
                  <input
                    type="tel"
                    name="businessPhone"
                    value={form.businessPhone}
                    onChange={handleChange}
                    minLength={10}
                    maxLength={20}
                    placeholder="Business contact number"
                    className={inputClass}
                  />
                </Field>

                <Field label="Business Email (Optional)">
                  <input
                    type="email"
                    name="businessEmail"
                    value={form.businessEmail}
                    onChange={handleChange}
                    placeholder="business@example.com"
                    className={inputClass}
                  />
                </Field>

                <Field label="Business Address">
                  <textarea
                    name="businessAddress"
                    value={form.businessAddress}
                    onChange={handleChange}
                    required
                    minLength={5}
                    maxLength={255}
                    rows={3}
                    placeholder="Street, Barangay, Ragay, Camarines Sur"
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Account Security
              </h2>

              <div className="space-y-4">
                <Field label="Password">
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      required
                      minLength={8}
                      maxLength={72}
                      placeholder="At least 8 characters"
                      className={`${inputClass} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </Field>

                <Field label="Confirm Password">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    required
                    placeholder="Confirm your password"
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-orange-600 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Submitting Application...' : 'Submit Merchant Application'}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-500">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-orange-600 hover:text-orange-700"
            >
              Login
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Your Town. Your Marketplace. Delivered.
        </p>
      </div>
    </div>
  )
}

const inputClass =
  'w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100'

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
    </div>
  )
}
