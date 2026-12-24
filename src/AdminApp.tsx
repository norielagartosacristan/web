
import { Navigate, Route, Routes } from 'react-router-dom'

import AdminLayout from './components/admin/AdminLayout'
import { useInternalAuth } from './context/internal-auth/InternalAuthContext'

import InternalLoginPage from './pages/admin/InternalLoginPage'
import InternalChangePasswordPage from './pages/admin/InternalChangePasswordPage'
import MovoEmployeeInvitationPage from './pages/admin/MovoEmployeeInvitationPage'

import AdminDashboardPage from './pages/admin/dashboard/AdminDashboardPage'
import DeliveryCoveragePage from './pages/admin/delivery-coverage/DeliveryCoveragePage'
import DeliverySettingsPage from './pages/admin/delivery-settings/DeliverySettingsPage'
import DispatchCenterPage from './pages/admin/dispatch/DispatchCenterPage'
import AdminEarningsPage from './pages/admin/earnings/AdminEarningsPage'

import FleetOwnersPage from './pages/admin/fleets/FleetOwnersPage'
import FleetBatchesPage from './pages/admin/fleets/FleetBatchesPage'
import FleetVehiclesPage from './pages/admin/fleets/FleetVehiclesPage'
import VehicleTypesPage from './pages/admin/fleets/VehicleTypesPage'
import DeliveryServiceTypesPage from './pages/admin/fleets/DeliveryServiceTypesPage'

import AdminMerchantsPage from './pages/admin/merchants/AdminMerchantsPage'
import AdminOrdersPage from './pages/admin/orders/AdminOrdersPage'
import AdminRidersPage from './pages/admin/riders/AdminRidersPage'
import AdminStoresPage from './pages/admin/stores/AdminStoresPage'

import EmailLogsPage from './pages/admin/email-logs/EmailLogsPage'
import EmailSettingsPage from './pages/admin/email-settings/EmailSettingsPage'
import ProductCategoriesPage from './pages/admin/product-categories/ProductCategoriesPage'
import RegisteredCustomersPage from './pages/admin/customers/RegisteredCustomersPage'
import MovoEmployeesPage from './pages/admin/employees/MovoEmployeesPage'

// General internal admin access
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

  if (!['SUPER_ADMIN', 'MOVO_ADMIN', 'MOVO_STAFF'].includes(user.role)) {
    return <Navigate to="/admin/login" replace />
  }

  if (user.mustChangePassword) {
    return <Navigate to="/admin/change-password" replace />
  }

  return <>{children}</>
}

// MOVO administrator-only access
function MovoAdminRoute({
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

  if (user.mustChangePassword) {
    return <Navigate to="/admin/change-password" replace />
  }

  if (!['SUPER_ADMIN', 'MOVO_ADMIN'].includes(user.role)) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <>{children}</>
}

// Password change access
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

// Standard admin page wrapper
function AdminPage({ children }: { children: React.ReactNode }) {
  return (
    <AdminRoute>
      <AdminLayout>{children}</AdminLayout>
    </AdminRoute>
  )
}

// MOVO administrator page wrapper
function MovoAdminPage({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <MovoAdminRoute>
      <AdminLayout>{children}</AdminLayout>
    </MovoAdminRoute>
  )
}

export default function AdminApp() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/admin/login" replace />}
      />

      {/* Authentication */}
      <Route
        path="/admin/login"
        element={<InternalLoginPage />}
      />

      <Route
        path="/employee-invitation/:token"
        element={<MovoEmployeeInvitationPage />}
      />

      <Route
        path="/admin/change-password"
        element={
          <InternalPasswordChangeRoute>
            <InternalChangePasswordPage />
          </InternalPasswordChangeRoute>
        }
      />

      {/* MOVO Employee Management - SUPER_ADMIN and MOVO_ADMIN only */}
      <Route
        path="/admin/employees"
        element={
          <MovoAdminPage>
            <MovoEmployeesPage />
          </MovoAdminPage>
        }
      />

      {/* Dashboard */}
      <Route
        path="/admin/dashboard"
        element={
          <AdminPage>
            <AdminDashboardPage />
          </AdminPage>
        }
      />

      {/* Operations */}
      <Route
        path="/admin/orders"
        element={
          <AdminPage>
            <AdminOrdersPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/dispatch"
        element={
          <AdminPage>
            <DispatchCenterPage />
          </AdminPage>
        }
      />

      {/* Management */}
      <Route
        path="/admin/stores"
        element={
          <AdminPage>
            <AdminStoresPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/product-categories"
        element={
          <AdminPage>
            <ProductCategoriesPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/customers"
        element={
          <AdminPage>
            <RegisteredCustomersPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/merchants"
        element={
          <AdminPage>
            <AdminMerchantsPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/riders"
        element={
          <AdminPage>
            <AdminRidersPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/fleet-owners"
        element={
          <AdminPage>
            <FleetOwnersPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/fleet-batches"
        element={
          <AdminPage>
            <FleetBatchesPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/fleet-vehicles"
        element={
          <AdminPage>
            <FleetVehiclesPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/vehicle-types"
        element={
          <AdminPage>
            <VehicleTypesPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/delivery-service-types"
        element={
          <AdminPage>
            <DeliveryServiceTypesPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/delivery-coverage"
        element={
          <AdminPage>
            <DeliveryCoveragePage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/delivery-settings"
        element={
          <AdminPage>
            <DeliverySettingsPage />
          </AdminPage>
        }
      />

      {/* Finance */}
      <Route
        path="/admin/earnings"
        element={
          <AdminPage>
            <AdminEarningsPage />
          </AdminPage>
        }
      />

      {/* System */}
      <Route
        path="/admin/email-logs"
        element={
          <AdminPage>
            <EmailLogsPage />
          </AdminPage>
        }
      />

      <Route
        path="/admin/email-settings"
        element={
          <AdminPage>
            <EmailSettingsPage />
          </AdminPage>
        }
      />

      {/* Fallback */}
      <Route
        path="*"
        element={<Navigate to="/admin/login" replace />}
      />
    </Routes>
  )
}
