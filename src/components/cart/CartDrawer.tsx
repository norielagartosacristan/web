
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { getAssetUrl } from '../../services/api'

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
  onCheckout: () => void
}

function CartDrawer({ isOpen, onClose, onCheckout }: CartDrawerProps) {
  const {
    items,
    subtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart()

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100]">
      <button
        type="button"
        aria-label="Close cart overlay"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
      />

      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Your Cart
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {items.length} different product(s)
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-700">
              <ShoppingBag size={34} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              Your cart is empty
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Discover local products and add your favorites to your cart.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-xl bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <img
                      src={getAssetUrl(item.image)}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                      className="h-24 w-24 rounded-xl object-cover"
                    />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="line-clamp-2 text-sm font-bold text-slate-900">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {item.storeName}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">
                        ₱{(item.price * item.quantity).toFixed(2)}
                      </span>

                      <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label="Decrease quantity"
                          className="text-slate-600 hover:text-blue-700"
                        >
                          <Minus size={15} />
                        </button>

                        <span className="min-w-4 text-center text-sm font-bold">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() => increaseQuantity(item.id)}
                          aria-label="Increase quantity"
                          className="text-slate-600 hover:text-blue-700"
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-600">
                  Subtotal
                </span>
                <span className="text-xl font-extrabold text-slate-900">
                  ₱{subtotal.toFixed(2)}
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Delivery fee and other charges will be calculated at checkout.
              </p>

              <button
                type="button"
                onClick={() => {
                  onCheckout()
                }}
                className="mt-5 w-full rounded-xl bg-blue-700 py-3.5 font-bold text-white transition hover:bg-blue-800"
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}

export default CartDrawer
