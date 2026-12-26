
import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import MerchantRegisterPage from './pages/auth/MerchantRegisterPage'
import ChangePasswordPage from './pages/auth/ChangePasswordPage'
import AdminLayout from './components/admin/AdminLayout'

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
  return (
    <main className="min-h-screen bg-white text-[#102A4C]">
     
        {/* Navigation */}
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">

            {/* Brand */}
            <a href="#home" className="flex shrink-0 items-center">
              <img
                src="/images/movo-logo.png"
                alt="MOVO Logo"
                className="h-9 w-auto object-contain sm:h-11"
              />
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-8 md:flex">
              <a href="#home" className="text-sm font-bold text-[#102A4C] hover:text-[#FF9F43]">
                Home
              </a>
              <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-[#FF9F43]">
                How It Works
              </a>
              <a href="#businesses" className="text-sm font-medium text-slate-600 hover:text-[#FF9F43]">
                For Businesses
              </a>
            </nav>

            {/* Desktop CTA */}
            <a
              href="#download"
              className="hidden rounded-xl bg-[#FF9F43] px-4 sm:px-5 py-3 text-sm font-bold text-[#102A4C] transition hover:bg-orange-300 md:inline-flex"
            >
              Download App →
            </a>

            {/* Mobile Navigation */}
            <details className="relative md:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-center rounded-lg border border-slate-200 p-2 text-[#102A4C]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </summary>

              <div className="absolute right-0 top-full mt-3 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                <nav className="flex flex-col gap-4">
                  <a href="#home" className="font-semibold text-[#102A4C]">Home</a>
                  <a href="#how-it-works" className="font-medium text-slate-600">How It Works</a>
                  <a href="#businesses" className="font-medium text-slate-600">For Businesses</a>
                  <a
                    href="#download"
                    className="rounded-lg bg-[#FF9F43] px-4 py-3 text-center font-bold text-[#102A4C]"
                  >
                    Download App →
                  </a>
                </nav>
              </div>
            </details>

          </div>
        </header>

        {/* Responsive Hero */}
        <section id="home" className="w-full overflow-hidden bg-[#102A4C]">
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet="/images/movo-hero-mobile.png"
            />

            <img
              src="/images/movo-hero-banner.png"
              alt="MOVO - Your Community. Your Stores. Delivered."
              className="block h-auto w-full"
            />
          </picture>
        </section>


      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-5 py-12 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-bold uppercase tracking-widest text-[#2878E5]">
            Simple and convenient
          </p>
          <h2 className="mt-3 text-2xl sm:text-3xl md:text-4xl font-extrabold">
            How MOVO Works
          </h2>
          <p className="mt-4 text-slate-500">
            Getting what you need from your local stores is easy.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {[
            {
              number: '01',
              title: 'Discover Local Stores',
              description:
                'Explore participating businesses and stores in your community.',
            },
            {
              number: '02',
              title: 'Choose What You Need',
              description:
                'Browse products and place your order through the MOVO app.',
            },
            {
              number: '03',
              title: 'Get It Delivered',
              description:
                'Your order is delivered conveniently by a MOVO rider.',
            },
          ].map((item) => (
            <div
              key={item.number}
              className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm"
            >
              <span className="text-4xl font-extrabold text-[#FF9F43]">
                {item.number}
              </span>
              <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-500">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Local businesses */}
      <section id="businesses" className="bg-[#F5F8FC] px-4 py-12 md:py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="font-bold uppercase tracking-widest text-[#2878E5]">
            Supporting our community
          </p>
          <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
            Local Businesses Deserve to Be Seen.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-slate-600">
            MOVO helps connect local businesses with customers through a
            convenient digital marketplace. Helping communities grow,
            one local business at a time.
          </p>
        </div>
      </section>

      {/* Download */}
      <section id="download" className="bg-white px-4 sm:px-5 py-12 md:py-20">
        <div className="mx-auto max-w-4xl rounded-3xl bg-[#102A4C] px-6 py-14 text-center md:px-12">
          <h2 className="text-3xl font-extrabold text-white md:text-4xl">
            Your Local Marketplace Awaits.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-blue-100">
            Get ready to discover and support local businesses with MOVO.
          </p>

          <span className="mt-8 inline-flex cursor-not-allowed rounded-xl bg-[#FF9F43] px-8 py-4 font-bold text-[#102A4C]">
            Coming Soon on Google Play
          </span>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B1E36] px-4 sm:px-5 py-8 text-center text-sm text-blue-200">
        <p className="font-bold text-white">MOVO</p>
        <p className="mt-2">
          Your Community. Your Stores. Delivered.
        </p>
        <p className="mt-4">
          © {new Date().getFullYear()} MOVO. All rights reserved.
        </p>
      </footer>
    </main>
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
