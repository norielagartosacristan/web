
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Menu, X, User, LogOut } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/auth/AuthContext'
import CartDrawer from '../cart/CartDrawer'

interface NavbarProps {
  onCheckout: () => void
}

function Navbar({ onCheckout }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  const { itemCount } = useCart()
  const { user, logout } = useAuth()
  const accountPath =
  user?.role === 'MERCHANT'
    ? '/merchant/dashboard'
    : user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
      ? '/admin/delivery-coverage'
      : '/account'

const accountLabel =
  user?.role === 'MERCHANT'
    ? 'Merchant Dashboard'
    : user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
      ? 'Admin Dashboard'
      : 'My Account'

  function handleLogout() {
    logout()
    setMenuOpen(false)
  }

  const CartButton = ({ mobile = false }: { mobile?: boolean }) => (
    <button
      type="button"
      onClick={() => setCartOpen(true)}
      aria-label={`Open shopping cart, ${itemCount} items`}
      className={`relative rounded-lg text-gray-700 transition hover:bg-blue-50 hover:text-blue-700 ${
        mobile ? 'p-2' : 'border border-gray-200 p-2.5'
      }`}
    >
      <ShoppingCart size={mobile ? 23 : 21} />

      {itemCount > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </button>
  )

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

          {/* Logo */}
          <Link to="/" className="text-2xl font-extrabold tracking-tight">
            <span className="text-blue-700">Bayan</span>
            <span className="text-green-500">Drop</span>
            <span className="ml-1 text-xs text-gray-400">®</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 md:flex">
            <Link to="/" className="font-medium text-gray-700 hover:text-blue-700">
              Home
            </Link>
            <a href="/#categories" className="font-medium text-gray-700 hover:text-blue-700">
              Categories
            </a>
            <a href="/#stores" className="font-medium text-gray-700 hover:text-blue-700">
              Stores
            </a>
            <a href="/#products" className="font-medium text-gray-700 hover:text-blue-700">
              Products
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-3 md:flex">
            <CartButton />

            {user ? (
              <>
                <Link
                to={accountPath}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  <User size={18} />
                  <span>{user.firstName}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-200"
                >
                  <LogOut size={17} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg border border-gray-200 px-4 py-2 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg bg-blue-700 px-5 py-2 font-semibold text-white hover:bg-blue-800"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex items-center gap-3 md:hidden">
            <CartButton mobile />

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-gray-700"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="border-t border-gray-100 bg-white px-5 py-4 md:hidden">
            <div className="flex flex-col gap-4">
              <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
              <a href="/#categories" onClick={() => setMenuOpen(false)}>Categories</a>
              <a href="/#stores" onClick={() => setMenuOpen(false)}>Stores</a>
              <a href="/#products" onClick={() => setMenuOpen(false)}>Products</a>

              <hr className="border-gray-100" />

              {user ? (
                <>
                  <Link
                    to={accountPath}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 font-semibold text-gray-700"
                  >
                    <User size={18} />
                    {accountLabel} ({user.firstName})
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-left font-semibold text-gray-700"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg border border-gray-200 px-4 py-2"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-blue-700 px-4 py-2 text-white"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false)
          onCheckout()
        }}
      />
    </>
  )
}

export default Navbar
