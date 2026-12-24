
import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import AdminLayout from './components/admin/AdminLayout'

import HeroSection from './components/home/HeroSection'
import CategorySection from './components/home/CategorySection'
import FeaturedStores from './components/home/FeaturedStores'
import FeaturedProducts from './components/home/FeaturedProducts'

import CheckoutPage from './components/checkout/CheckoutPage'

import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import MerchantRegisterPage from './pages/auth/MerchantRegisterPage'
import ChangePasswordPage from './pages/auth/ChangePasswordPage'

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
import FleetOwnersPage from './pages/admin/fleets/FleetOwnersPage'
import FleetBatchesPage from './pages/admin/fleets/FleetBatchesPage'
import VehicleTypesPage from './pages/admin/fleets/VehicleTypesPage'
import FleetVehiclesPage from './pages/admin/fleets/FleetVehiclesPage'
import DeliveryServiceTypesPage from './pages/admin/fleets/DeliveryServiceTypesPage'
import DeliverySettingsPage from './pages/admin/delivery-settings/DeliverySettingsPage'

import MerchantRoute from './components/merchant/MerchantRoute'
import MerchantLayout from './components/merchant/MerchantLayout'
import MerchantDashboardPage from './pages/merchant/MerchantDashboardPage'
import MerchantStoresPage from './pages/merchant/MerchantStoresPage'
import MerchantProductsPage from './pages/merchant/MerchantProductsPage'
import MerchantOrdersPage from './pages/merchant/MerchantOrdersPage'
import MerchantApplicationPage from './pages/merchant/MerchantApplicationPage'
import AdminMerchantsPage from './pages/admin/merchants/AdminMerchantsPage'
import MerchantStaffPage from './pages/merchant/MerchantStaffPage'
import MerchantLoginPage from './pages/auth/MerchantLoginPage'

import StaffWorkspacePage from './pages/staff/StaffWorkspacePage'
import { useAuth } from './context/auth/AuthContext'
import PrivacyPolicy from './pages/PrivacyPolicy'
import DeleteAccountPage from './pages/DeleteAccountPage'
import DeleteCustomerAccountPage from './pages/DeleteCustomerAccountPage'
import UnderConstruction from './pages/UnderConstruction'
import InternalLoginPage from './pages/admin/InternalLoginPage'
import InternalChangePasswordPage from './pages/admin/InternalChangePasswordPage'
import { useInternalAuth } from './context/internal-auth/InternalAuthContext'
import StaffInvitationPage from './pages/auth/StaffInvitationPage'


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

      <Footer />
    </>
  )
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useInternalAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    )
  }

  if (!user) {
    const hasInternalToken = Boolean(
      localStorage.getItem('movo_internal_token'),
    )

    return (
      <Navigate
        to={hasInternalToken ? '/admin/change-password' : '/admin/login'}
        replace
      />
    )
  }

  if (
    !['SUPER_ADMIN', 'MOVO_ADMIN', 'MOVO_STAFF'].includes(user.role)
  ) {
    return <Navigate to="/admin/login" replace />
  }

  if (user.mustChangePassword) {
    return <Navigate to="/admin/change-password" replace />
  }

  return <>{children}</>
}

function StaffRoute({ children }: { children: React.ReactNode }) {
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

  if (user.mustChangePassword) {
    return <Navigate to="/change-password" replace />
  }

  if (user.role !== 'CUSTOMER') {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

function PasswordChangeRoute({
  children,
}: {
  children: React.ReactNode
}) {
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

  if (!user.mustChangePassword) {
    return <Navigate to="/staff" replace />
  }

  return <>{children}</>
}

function InternalPasswordChangeRoute({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useInternalAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    )
  }

  const hasInternalToken = Boolean(
    localStorage.getItem('movo_internal_token'),
  )

  if (!hasInternalToken) {
    return <Navigate to="/admin/login" replace />
  }

  if (user && !user.mustChangePassword) {
    return <Navigate to="/admin/dashboard" replace />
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
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route
        path="/delete-account"
        element={<DeleteAccountPage />}
      />

      <Route
        path="/delete-customer-account"
        element={<DeleteCustomerAccountPage />}
      />
      <Route path="*" element={<UnderConstruction />} />

      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/change-password"
        element={
          <PasswordChangeRoute>
            <ChangePasswordPage />
          </PasswordChangeRoute>
        }
      />
      <Route
        path="/staff-invitation/:token"
        element={<StaffInvitationPage />}
      />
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

      {/* MOVO Internal Authentication */}
        <Route
          path="/admin/login"
          element={<InternalLoginPage />}
        />

        <Route
          path="/admin/change-password"
          element={
            <InternalPasswordChangeRoute>
              <InternalChangePasswordPage />
            </InternalPasswordChangeRoute>
          }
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
        path="/admin/fleet-owners"
        element={
          <AdminRoute>
            <AdminLayout>
              <FleetOwnersPage />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/vehicle-types"
        element={
          <AdminRoute>
            <AdminLayout>
              <VehicleTypesPage />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/fleet-vehicles"
        element={
          <AdminRoute>
            <AdminLayout>
              <FleetVehiclesPage />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/fleet-batches"
        element={
          <AdminRoute>
            <AdminLayout>
              <FleetBatchesPage />
            </AdminLayout>
          </AdminRoute>
        }
      />
     <Route
        path="/staff"
        element={
          <StaffRoute>
            <StaffWorkspacePage />
          </StaffRoute>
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
        path="/admin/delivery-settings"
        element={
          <AdminRoute>
            <AdminLayout>
              <DeliverySettingsPage />
            </AdminLayout>
          </AdminRoute>
        }
      />
      <Route
        path="/admin/delivery-service-types"
        element={
          <AdminRoute>
            <AdminLayout>
              <DeliveryServiceTypesPage />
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
        path="/merchant/staff"
        element={
          <MerchantRoute>
            <MerchantLayout>
              <MerchantStaffPage />
            </MerchantLayout>
          </MerchantRoute>
        }
      />
      <Route path="/merchant/login" element={<MerchantLoginPage />} />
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
