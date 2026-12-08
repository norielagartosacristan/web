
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
  PackageCheck,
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

interface OrderItem {
  id: string
  productName: string
  quantity: number
  unitPrice: number | string
  lineTotal: number | string
}

interface StoreOrder {
  id: string
  subtotal: number | string
  deliveryFee: number | string
  total: number | string
  store?: {
    name: string
  }
  items: OrderItem[]
  delivery?: {
    status: string
  } | null
  codPayment?: {
    amount: number | string
    status: string
  } | null
}

interface CreatedOrder {
  id: string
  orderNumber: string
  subtotal: number | string
  deliveryFee: number | string
  grandTotal: number | string
  status: string
  paymentMethod: string
  notes?: string | null
  storeOrders: StoreOrder[]
}

function money(value: number | string | undefined | null) {
  return Number(value ?? 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function CheckoutPage({ onBack }: CheckoutPageProps) {
  const { items, subtotal, clearCart } = useCart()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [quote, setQuote] = useState<DeliveryQuote | null>(null)

  const [loadingAddresses, setLoadingAddresses] = useState(true)
  const [loadingQuote, setLoadingQuote] = useState(false)
  const [placingOrder, setPlacingOrder] = useState(false)

  const [error, setError] = useState('')
  const [quoteError, setQuoteError] = useState('')
  const [authRequired, setAuthRequired] = useState(false)

  const [notes, setNotes] = useState('')
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null)

  const selectedAddress =
    addresses.find((address) => address.id === selectedAddressId) || null

  const deliveryFee = Number(quote?.deliveryFee ?? 0)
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
          result.data?.addresses || []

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
          const deliveryQuote = result.data.quote

          setQuote({
            ...deliveryQuote,
            deliveryFee: Number(deliveryQuote.deliveryFee),
          })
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

  // Place the actual order through the backend.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (placingOrder) return

    if (!selectedAddress) {
      setError('Please select a delivery address.')
      return
    }

    if (!quote || !quote.deliveryAvailable) {
      setError('Your selected address is not eligible for delivery.')
      return
    }

    const token = localStorage.getItem('bayandrop_token')

    if (!token) {
      setAuthRequired(true)
      return
    }

    try {
      setPlacingOrder(true)
      setError('')

      const response = await fetch(`${API_URL}/cart/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          addressId: selectedAddressId,
          notes: notes.trim() || undefined,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          setAuthRequired(true)
          return
        }

        throw new Error(result.message || 'Unable to place your order')
      }

      const orderData: CreatedOrder =
        result.data?.order ?? result.data

      if (!orderData?.orderNumber) {
        throw new Error(
          'The server response did not contain a valid order confirmation.',
        )
      }

      // Only clear the local cart after the server confirms success.
      clearCart()
      setCreatedOrder(orderData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong while placing your order.',
      )
    } finally {
      setPlacingOrder(false)
    }
  }

  // Empty cart.
  if (items.length === 0 && !createdOrder) {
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

  // Login required.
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

  // Successful order confirmation.
  if (createdOrder) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-16">
        <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm md:p-10">
          <div className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 size={46} className="text-green-600" />
            </div>

            <h1 className="mt-5 text-2xl font-extrabold text-slate-900 md:text-3xl">
              Order Placed Successfully!
            </h1>

            <p className="mt-2 text-slate-500">
              Thank you for shopping with BayanDrop.
            </p>

            <div className="mt-6 rounded-xl bg-blue-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Your Order Number
              </p>

              <p className="mt-1 text-xl font-extrabold text-blue-800">
                {createdOrder.orderNumber}
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-slate-200 p-5">
            <h2 className="font-extrabold text-slate-900">
              Order Summary
            </h2>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>₱{money(createdOrder.subtotal)}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span>₱{money(createdOrder.deliveryFee)}</span>
              </div>

              <div className="border-t border-slate-200 pt-3">
                <div className="flex justify-between font-extrabold text-slate-900">
                  <span>Total Amount</span>
                  <span className="text-blue-700">
                    ₱{money(createdOrder.grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-lg bg-green-50 p-4">
              <Banknote size={24} className="shrink-0 text-green-700" />

              <div>
                <p className="font-bold text-green-800">
                  Cash on Delivery
                </p>
                <p className="text-xs text-green-700">
                  Pay when your order arrives.
                </p>
              </div>
            </div>
          </div>

          {createdOrder.storeOrders?.length > 0 && (
            <div className="mt-6">
              <h2 className="font-extrabold text-slate-900">
                Store Orders
              </h2>

              <div className="mt-3 space-y-3">
                {createdOrder.storeOrders.map((storeOrder, index) => (
                  <div
                    key={storeOrder.id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-slate-900">
                        {storeOrder.store?.name || `Store ${index + 1}`}
                      </p>

                      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                        {storeOrder.delivery?.status || 'PENDING'}
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      {storeOrder.items?.map((item) => (
                        <div
                          key={item.id}
                          className="flex justify-between gap-3 text-sm"
                        >
                          <span className="text-slate-600">
                            {item.productName} × {item.quantity}
                          </span>

                          <span className="font-semibold text-slate-800">
                            ₱{money(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-sm font-bold">
                      <span>Store Total</span>
                      <span>₱{money(storeOrder.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              <PackageCheck size={19} />
              What's next?
            </div>

            <p className="mt-2">
              Your order has been received. You can check its status as it
              moves through the fulfillment process.
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="mt-7 w-full rounded-xl bg-blue-700 py-3.5 font-bold text-white transition hover:bg-blue-800"
          >
            Continue Shopping
          </button>
        </div>
      </main>
    )
  }

  // Checkout form.
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 md:py-14">
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={onBack}
          disabled={placingOrder}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700 disabled:opacity-50"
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
            <AlertCircle size={20} className="shrink-0" />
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
                              disabled={placingOrder}
                              onChange={() => {
                                setSelectedAddressId(address.id)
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

                        <p className="mt-1 text-sm">{quoteError}</p>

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
                            ₱{money(quote.deliveryFee)}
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

                <label className="flex items-center gap-4 rounded-xl border-2 border-green-500 bg-green-50 p-4">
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
                  disabled={placingOrder}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Special instructions for the rider..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {notes.length}/500
                </p>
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
                        ₱{money(item.price * item.quantity)}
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
                    ₱{money(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Delivery Fee</span>

                  <span className="font-semibold text-slate-900">
                    {loadingQuote
                      ? 'Calculating...'
                      : quote
                        ? `₱${money(deliveryFee)}`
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
                  {quote ? `₱${money(total)}` : '—'}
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
                  placingOrder ||
                  loadingAddresses ||
                  loadingQuote ||
                  !selectedAddress ||
                  !quote ||
                  !quote.deliveryAvailable ||
                  !!quoteError
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3.5 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {placingOrder ? (
                  <>
                    <Loader2 size={19} className="animate-spin" />
                    Placing Your Order...
                  </>
                ) : loadingQuote ? (
                  'Checking Delivery...'
                ) : quoteError ? (
                  'Delivery Unavailable'
                ) : !quote ? (
                  'Select Delivery Address'
                ) : (
                  'Place Order'
                )}
              </button>

              <p className="mt-3 text-center text-xs text-slate-400">
                By placing your order, you confirm that your delivery details
                are correct.
              </p>
            </aside>
          </div>
        </form>
      </div>
    </main>
  )
}

export default CheckoutPage

