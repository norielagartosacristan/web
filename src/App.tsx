
import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'

import Navbar from './components/layout/Navbar'
import HeroSection from './components/home/HeroSection'
import CategorySection from './components/home/CategorySection'
import FeaturedStores from './components/home/FeaturedStores'
import FeaturedProducts from './components/home/FeaturedProducts'
import CheckoutPage from './components/checkout/CheckoutPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import MyAccountPage from './pages/account/MyAccountPage'
import MyAddressesPage from './pages/account/MyAddressesPage'
import { Navigate } from 'react-router-dom'
import { useAuth } from './context/auth/AuthContext'
import DeliveryCoveragePage from './pages/admin/delivery-coverage/DeliveryCoveragePage'
import MerchantRoute from './components/merchant/MerchantRoute'
import MerchantDashboardPage from './pages/merchant/MerchantDashboardPage'

function HomePage() {
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  return (
    <>
      <Navbar onCheckout={() => setCheckoutOpen(true)} />

      {checkoutOpen ? (
        <CheckoutPage onBack={() => setCheckoutOpen(false)} />
      ) : (
        <>
          <HeroSection />
          <CategorySection />
          <FeaturedStores />
          <FeaturedProducts />
        </>
      )}
    </>
  )
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/account" element={<MyAccountPage />} />
      <Route path="/account/addresses" element={<MyAddressesPage />} />
      <Route
        path="/admin/delivery-coverage"
        element={
          <AdminRoute>
            <DeliveryCoveragePage />
          </AdminRoute>
        }
      />
      <Route
        path="/merchant/dashboard"
        element={
          <MerchantRoute>
            <MerchantDashboardPage />
          </MerchantRoute>
        }
      />
    </Routes>
  )
}

export default App
