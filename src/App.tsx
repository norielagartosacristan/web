
import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

import Navbar from './components/layout/Navbar'
import AdminLayout from './components/admin/AdminLayout'

import HeroSection from './components/home/HeroSection'
import CategorySection from './components/home/CategorySection'
import FeaturedStores from './components/home/FeaturedStores'
import FeaturedProducts from './components/home/FeaturedProducts'

import CheckoutPage from './components/checkout/CheckoutPage'

import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import MerchantRegisterPage from './pages/auth/MerchantRegisterPage'

import MyAccountPage from './pages/account/MyAccountPage'
import MyAddressesPage from './pages/account/MyAddressesPage'
import MyOrdersPage from './pages/account/MyOrdersPage'
import OrderDetailsPage from './pages/account/OrderDetailsPage'

import StoresPage from './pages/StoresPage'
import StoreDetailsPage from './pages/StoreDetailsPage'

import DeliveryCoveragePage from './pages/admin/delivery-coverage/DeliveryCoveragePage'
import AdminStoresPage from './pages/admin/stores/AdminStoresPage'
import AdminRidersPage from './pages/admin/riders/AdminRidersPage'
import AdminDashboardPage from './pages/admin/dashboard/AdminDashboardPage'
import AdminOrdersPage from './pages/admin/orders/AdminOrdersPage'
import DispatchCenterPage from './pages/admin/dispatch/DispatchCenterPage'
import AdminEarningsPage from './pages/admin/earnings/AdminEarningsPage'

import MerchantRoute from './components/merchant/MerchantRoute'
import MerchantLayout from './components/merchant/MerchantLayout'
import MerchantDashboardPage from './pages/merchant/MerchantDashboardPage'
import MerchantStoresPage from './pages/merchant/MerchantStoresPage'
import MerchantProductsPage from './pages/merchant/MerchantProductsPage'
import MerchantOrdersPage from './pages/merchant/MerchantOrdersPage'
import MerchantApplicationPage from './pages/merchant/MerchantApplicationPage'
import AdminMerchantsPage from './pages/admin/merchants/AdminMerchantsPage'

import { useAuth } from './context/auth/AuthContext'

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
      {/* Customer */}
      <Route path="/" element={<HomePage />} />
      <Route path="/stores" element={<StoresPage />} />
      <Route path="/stores/:slug" element={<StoreDetailsPage />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/merchant/register"
        element={<MerchantRegisterPage />}
      />

      <Route path="/account" element={<MyAccountPage />} />
      <Route path="/account/addresses" element={<MyAddressesPage />} />
      <Route path="/account/orders" element={<MyOrdersPage />} />
      <Route
        path="/account/orders/:orderId"
        element={<OrderDetailsPage />}
      />

      {/* Admin */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminDashboardPage />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/delivery-coverage"
        element={
          <AdminRoute>
            <AdminLayout>
              <DeliveryCoveragePage />
            </AdminLayout>
          </AdminRoute>
        }
      />
    <Route
      path="/admin/earnings"
      element={
        <AdminRoute>
          <AdminLayout>
            <AdminEarningsPage />
          </AdminLayout>
        </AdminRoute>
      }
    />
      <Route
        path="/admin/dispatch"
        element={
          <AdminRoute>
            <AdminLayout>
              <DispatchCenterPage />
            </AdminLayout>
          </AdminRoute>
        }
      />

      <Route
        path="/admin/stores"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminStoresPage />
            </AdminLayout>
          </AdminRoute>
        }
      />

      <Route
        path="/admin/merchants"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminMerchantsPage />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/orders"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminOrdersPage />
            </AdminLayout>
          </AdminRoute>
        }
      />

      <Route
        path="/admin/riders"
        element={
          <AdminRoute>
            <AdminLayout>
              <AdminRidersPage />
            </AdminLayout>
          </AdminRoute>
        }
      />

           {/* Merchant */}
      <Route
        path="/merchant/dashboard"
        element={
          <MerchantRoute>
            <MerchantLayout>
              <MerchantDashboardPage />
            </MerchantLayout>
          </MerchantRoute>
        }
      />

      <Route
        path="/merchant/stores"
        element={
          <MerchantRoute>
            <MerchantLayout>
              <MerchantStoresPage />
            </MerchantLayout>
          </MerchantRoute>
        }
      />

      <Route
        path="/merchant/products"
        element={
          <MerchantRoute>
            <MerchantLayout>
              <MerchantProductsPage />
            </MerchantLayout>
          </MerchantRoute>
        }
      />
    <Route
        path="/merchant/apply"
        element={<MerchantApplicationPage />}
      />
      <Route
        path="/merchant/orders"
        element={
          <MerchantRoute>
            <MerchantLayout>
              <MerchantOrdersPage />
            </MerchantLayout>
          </MerchantRoute>
        }
      />
    </Routes>
  )
}

export default App
