
import { useState, type FormEvent } from 'react'
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  Banknote,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react'
import { useCart } from '../../context/CartContext'

interface CheckoutPageProps {
  onBack: () => void
}

function CheckoutPage({ onBack }: CheckoutPageProps) {
  const { items, subtotal } = useCart()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [barangay, setBarangay] = useState('')
  const [address, setAddress] = useState('')
  const [landmark, setLandmark] = useState('')
  const [notes, setNotes] = useState('')
  const [submitted, setSubmitted] = useState(false)

  // Delivery fee will be calculated by the backend later.
  const deliveryFee = 0
  const total = subtotal + deliveryFee

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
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

  if (submitted) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-20">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <CheckCircle2 size={48} className="mx-auto text-green-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Checkout details validated!
          </h1>
          <p className="mt-2 text-slate-500">
            Your delivery information is complete. Actual order placement will
            be enabled when we connect the BayanDrop backend.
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
            Provide your delivery details and review your order.
          </p>
        </div>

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
                      Delivery Information
                    </h2>
                    <p className="text-sm text-slate-500">
                      Where should we deliver your order?
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Full Name
                    </label>
                    <div className="relative">
                      <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        required
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="09XX XXX XXXX"
                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Municipality
                    </label>
                    <input
                      value="Ragay, Camarines Sur"
                      readOnly
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-600"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Initial service area. We can make this selectable when
                      additional municipalities are supported.
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Barangay
                    </label>
                    <input
                      required
                      value={barangay}
                      onChange={(event) => setBarangay(event.target.value)}
                      placeholder="Enter your barangay"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Complete Address
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      placeholder="House number, street, purok, or sitio"
                      className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Landmark <span className="font-normal text-slate-400">(Optional)</span>
                    </label>
                    <input
                      value={landmark}
                      onChange={(event) => setLandmark(event.target.value)}
                      placeholder="Near school, church, or other landmark"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Delivery Notes <span className="font-normal text-slate-400">(Optional)</span>
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Any special instructions for the rider?"
                      className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>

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
                      Choose how you want to pay.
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
            </section>

            {/* Order Summary */}
            <aside className="h-fit rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900">
                Order Summary
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {items.reduce((sum, item) => sum + item.quantity, 0)} item(s) in your cart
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
                    To be calculated
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-slate-100" />

              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Estimated Total</span>
                <span className="text-xl font-extrabold text-blue-700">
                  ₱{total.toFixed(2)}
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-400">
                Delivery fee is not included yet and will be calculated once
                delivery rates are configured.
              </p>

              <button
                type="submit"
                className="mt-6 w-full rounded-xl bg-blue-700 py-3.5 font-bold text-white transition hover:bg-blue-800"
              >
                Continue
              </button>

              <p className="mt-3 text-center text-xs text-slate-400">
                By continuing, you confirm that your delivery details are correct.
              </p>
            </aside>
          </div>
        </form>
      </div>
    </main>
  )
}

export default CheckoutPage
