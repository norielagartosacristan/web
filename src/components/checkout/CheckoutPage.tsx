
import { useEffect, useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  Banknote,
  ShoppingBag,
  CheckCircle2,
  Loader2,
  Clock,
  AlertCircle,
  Plus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

interface CheckoutPageProps {
  onBack: () => void
}

interface Address {
  id: string
  label: string | null
  type: 'HOME' | 'WORK' | 'OTHER'
  recipientName: string
  recipientPhone: string
  streetAddress: string
  landmark: string | null
  barangayId: string | null
  isDefault: boolean
  barangay: {
    id: string
    name: string
    municipality: {
      id: string
      name: string
      province: string
    }
  } | null
}

interface DeliveryQuote {
  addressId: string
  deliveryAvailable: boolean
  barangay: string
  municipality: string
  province: string
  deliveryFee: number
  estimatedDeliveryMinutes: number
}

function CheckoutPage({ onBack }: CheckoutPageProps) {
  const { items, subtotal } = useCart()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [quote, setQuote] = useState<DeliveryQuote | null>(null)

  const [loadingAddresses, setLoadingAddresses] = useState(true)
  const [loadingQuote, setLoadingQuote] = useState(false)

  const [error, setError] = useState('')
  const [quoteError, setQuoteError] = useState('')
  const [authRequired, setAuthRequired] = useState(false)

  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const selectedAddress =
    addresses.find((address) => address.id === selectedAddressId) || null

  const deliveryFee = quote?.deliveryFee ?? 0
  const total = subtotal + deliveryFee

  // Load customer's saved addresses.
  useEffect(() => {
    let cancelled = false

    async function loadAddresses() {
      const token = localStorage.getItem('bayandrop_token')

      if (!token) {
        setAuthRequired(true)
        setLoadingAddresses(false)
        return
      }

      try {
        setLoadingAddresses(true)
        setError('')

        const response = await fetch(`${API_URL}/addresses`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const result = await response.json()

        if (!response.ok) {
          if (response.status === 401) {
            setAuthRequired(true)
            return
          }

          throw new Error(result.message || 'Unable to load addresses')
        }

        if (cancelled) return

        const customerAddresses: Address[] =
          result.data.addresses || []

        setAddresses(customerAddresses)

        const defaultAddress =
          customerAddresses.find((address) => address.isDefault) ||
          customerAddresses[0]

        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your saved addresses',
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingAddresses(false)
        }
      }
    }

    void loadAddresses()

    return () => {
      cancelled = true
    }
  }, [])

  // Calculate delivery fee whenever the selected address changes.
  useEffect(() => {
    let cancelled = false

    async function loadDeliveryQuote() {
      if (!selectedAddressId) {
        setQuote(null)
        setQuoteError('')
        return
      }

      const token = localStorage.getItem('bayandrop_token')

      if (!token) return

      try {
        setLoadingQuote(true)
        setQuote(null)
        setQuoteError('')

        const response = await fetch(
          `${API_URL}/addresses/${selectedAddressId}/delivery-quote`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        )

        const result = await response.json()

        if (!response.ok) {
          throw new Error(
            result.message || 'Unable to calculate delivery fee',
          )
        }

        if (!cancelled) {
          setQuote(result.data.quote)
        }
      } catch (err) {
        if (!cancelled) {
          setQuote(null)
          setQuoteError(
            err instanceof Error
              ? err.message
              : 'Unable to calculate delivery fee',
          )
        }
      } finally {
        if (!cancelled) {
          setLoadingQuote(false)
        }
      }
    }

    void loadDeliveryQuote()

    return () => {
      cancelled = true
    }
  }, [selectedAddressId])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedAddress) {
      setError('Please select a delivery address.')
      return
    }

    if (!quote || !quote.deliveryAvailable) {
      setError('Your selected address is not eligible for delivery.')
      return
    }

    setError('')
    setSubmitted(true)
  }

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-20">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <ShoppingBag size={42} className="mx-auto text-slate-400" />

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Your cart is empty
          </h1>

          <p className="mt-2 text-slate-500">
            Add products to your cart before proceeding to checkout.
          </p>

          <button
            type="button"
            onClick={onBack}
            className="mt-6 rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800"
          >
            Back to Shopping
          </button>
        </div>
      </main>
    )
  }

  if (authRequired) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-20">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <User size={42} className="mx-auto text-blue-600" />

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Login Required
          </h1>

          <p className="mt-2 text-slate-500">
            Please log in to select your saved delivery address and continue
            checkout.
          </p>

          <Link
            to="/login"
            className="mt-6 inline-block rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800"
          >
            Login to Continue
          </Link>

          <button
            type="button"
            onClick={onBack}
            className="mt-4 block w-full text-sm font-semibold text-slate-500 hover:text-blue-700"
          >
            Back to Shopping
          </button>
        </div>
      </main>
    )
  }

  if (submitted) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-20">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <CheckCircle2 size={48} className="mx-auto text-green-600" />

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Delivery Details Validated!
          </h1>

          <p className="mt-2 text-slate-500">
            Your delivery address and delivery fee have been successfully
            validated.
          </p>

          <div className="mt-6 rounded-xl bg-slate-50 p-5 text-left">
            <p className="font-bold text-slate-900">
              {selectedAddress?.recipientName}
            </p>

            <p className="mt-1 text-sm text-slate-600">
              {selectedAddress?.streetAddress}
            </p>

            <p className="text-sm text-slate-600">
              {quote?.barangay}, {quote?.municipality}, {quote?.province}
            </p>

            <div className="mt-4 border-t border-slate-200 pt-4">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>₱{subtotal.toFixed(2)}</span>
              </div>

              <div className="mt-2 flex justify-between text-sm">
                <span>Delivery Fee</span>
                <span>₱{deliveryFee.toFixed(2)}</span>
              </div>

              <div className="mt-3 flex justify-between font-extrabold">
                <span>Estimated Total</span>
                <span className="text-blue-700">
                  ₱{total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm text-amber-700">
            Actual order placement is not yet enabled. This step only validates
            your checkout information.
          </p>

          <button
            type="button"
            onClick={onBack}
            className="mt-6 rounded-xl bg-blue-700 px-6 py-3 font-bold text-white hover:bg-blue-800"
          >
            Back to Shopping
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 md:py-14">
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={onBack}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft size={18} />
          Continue Shopping
        </button>

        <div className="mb-8">
          <span className="text-sm font-bold uppercase tracking-widest text-green-600">
            Almost there
          </span>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 md:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-slate-500">
            Select your delivery address and review your order.
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">

            {/* Delivery Information */}
            <section className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Delivery Address
                    </h2>

                    <p className="text-sm text-slate-500">
                      Select where you want your order delivered.
                    </p>
                  </div>
                </div>

                {loadingAddresses ? (
                  <div className="flex items-center gap-2 py-8 text-slate-500">
                    <Loader2 size={20} className="animate-spin" />
                    Loading your saved addresses...
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
                    <MapPin size={32} className="mx-auto text-slate-400" />

                    <p className="mt-3 font-semibold text-slate-800">
                      No saved delivery address
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Add a delivery address to continue.
                    </p>

                    <Link
                      to="/account/addresses"
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800"
                    >
                      <Plus size={18} />
                      Add Address
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {addresses.map((address) => (
                        <label
                          key={address.id}
                          className={`block cursor-pointer rounded-xl border-2 p-4 transition ${
                            selectedAddressId === address.id
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="deliveryAddress"
                              value={address.id}
                              checked={selectedAddressId === address.id}
                              onChange={() => {
                                setSelectedAddressId(address.id)
                                setSubmitted(false)
                                setError('')
                              }}
                              className="mt-1 h-4 w-4 accent-blue-700"
                            />

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-slate-900">
                                  {address.label || address.type}
                                </span>

                                {address.isDefault && (
                                  <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-700">
                                    Default
                                  </span>
                                )}
                              </div>

                              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <User size={15} />
                                {address.recipientName}
                              </p>

                              <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
                                <Phone size={15} />
                                {address.recipientPhone}
                              </p>

                              <p className="mt-2 text-sm text-slate-600">
                                {address.streetAddress}
                              </p>

                              {address.barangay && (
                                <p className="text-sm text-slate-500">
                                  {address.barangay.name},{' '}
                                  {address.barangay.municipality.name},{' '}
                                  {address.barangay.municipality.province}
                                </p>
                              )}

                              {address.landmark && (
                                <p className="mt-1 text-xs text-slate-500">
                                  Landmark: {address.landmark}
                                </p>
                              )}
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>

                    <Link
                      to="/account/addresses"
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-800"
                    >
                      <Plus size={17} />
                      Manage My Addresses
                    </Link>
                  </>
                )}
              </div>

              {/* Delivery Availability */}
              {selectedAddress && (
                <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-xl bg-green-50 p-3 text-green-700">
                      <MapPin size={22} />
                    </div>

                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900">
                        Delivery Availability
                      </h2>

                      <p className="text-sm text-slate-500">
                        Checking delivery service for your selected barangay.
                      </p>
                    </div>
                  </div>

                  {loadingQuote ? (
                    <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4 text-blue-700">
                      <Loader2 size={20} className="animate-spin" />
                      Checking delivery availability...
                    </div>
                  ) : quoteError ? (
                    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                      <AlertCircle size={22} className="mt-0.5 shrink-0" />

                      <div>
                        <p className="font-bold">
                          Delivery Not Available
                        </p>

                        <p className="mt-1 text-sm">
                          {quoteError}
                        </p>

                        <p className="mt-2 text-xs">
                          Please select another saved address or contact the
                          store for assistance.
                        </p>
                      </div>
                    </div>
                  ) : quote ? (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-5">
                      <div className="flex items-center gap-2 font-bold text-green-800">
                        <CheckCircle2 size={20} />
                        Delivery Available!
                      </div>

                      <p className="mt-2 text-sm text-green-700">
                        {quote.barangay}, {quote.municipality},{' '}
                        {quote.province}
                      </p>

                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-lg bg-white p-4">
                          <p className="text-xs text-slate-500">
                            Delivery Fee
                          </p>

                          <p className="mt-1 text-xl font-extrabold text-slate-900">
                            ₱{quote.deliveryFee.toFixed(2)}
                          </p>
                        </div>

                        <div className="rounded-lg bg-white p-4">
                          <p className="text-xs text-slate-500">
                            Estimated Delivery
                          </p>

                          <p className="mt-1 flex items-center gap-2 text-xl font-extrabold text-slate-900">
                            <Clock size={19} />
                            {quote.estimatedDeliveryMinutes} minutes
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Payment Method */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
                <div className="mb-5 flex items-center gap-3">
                  <div className="rounded-xl bg-green-50 p-3 text-green-700">
                    <Banknote size={22} />
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Payment Method
                    </h2>

                    <p className="text-sm text-slate-500">
                      Available payment method.
                    </p>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-green-500 bg-green-50 p-4">
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked
                    readOnly
                    className="h-4 w-4 accent-green-600"
                  />

                  <div className="flex-1">
                    <p className="font-bold text-slate-900">
                      Cash on Delivery
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Pay in cash when your order arrives.
                    </p>
                  </div>

                  <Banknote size={24} className="text-green-700" />
                </label>
              </div>

              {/* Delivery Notes */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <label className="mb-2 block text-sm font-bold text-slate-700">
                  Delivery Notes (Optional)
                </label>

                <textarea
                  rows={3}
                  maxLength={500}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Special instructions for the rider..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </section>

            {/* Order Summary */}
            <aside className="h-fit rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900">
                Order Summary
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {items.reduce((sum, item) => sum + item.quantity, 0)} item(s)
                in your cart
              </p>

              <div className="mt-6 max-h-80 space-y-4 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 rounded-xl object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-bold text-slate-800">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.storeName} · Qty: {item.quantity}
                      </p>

                      <p className="mt-1 text-sm font-bold text-slate-900">
                        ₱{(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="my-5 border-t border-slate-100" />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    ₱{subtotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Delivery Fee</span>

                  <span className="font-semibold text-slate-900">
                    {loadingQuote
                      ? 'Calculating...'
                      : quote
                        ? `₱${deliveryFee.toFixed(2)}`
                        : 'Not available'}
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-slate-100" />

              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">
                  Estimated Total
                </span>

                <span className="text-xl font-extrabold text-blue-700">
                  {quote
                    ? `₱${total.toFixed(2)}`
                    : '—'}
                </span>
              </div>

              {quote && (
                <p className="mt-2 text-xs text-slate-500">
                  Estimated delivery: {quote.estimatedDeliveryMinutes} minutes.
                </p>
              )}

              <button
                type="submit"
                disabled={
                  loadingAddresses ||
                  loadingQuote ||
                  !selectedAddress ||
                  !quote ||
                  !!quoteError
                }
                className="mt-6 w-full rounded-xl bg-blue-700 py-3.5 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {loadingQuote
                  ? 'Checking Delivery...'
                  : quoteError
                    ? 'Delivery Unavailable'
                    : !quote
                      ? 'Select Delivery Address'
                      : 'Continue'}
              </button>

              <p className="mt-3 text-center text-xs text-slate-400">
                By continuing, you confirm that your delivery details are
                correct.
              </p>
            </aside>
          </div>
        </form>
      </div>
    </main>
  )
}

export default CheckoutPage
