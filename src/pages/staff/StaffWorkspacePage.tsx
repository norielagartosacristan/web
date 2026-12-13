
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Warehouse,
  ChartNoAxesCombined,
  Store,
  LogOut,
  ShieldCheck,
  RefreshCw,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  MapPin,
  UserRound,
  ArrowUpRight,
  LockKeyhole,
  CheckCircle2,
  Building2,
} from 'lucide-react'

import { useAuth } from '../../context/auth/AuthContext'
import { apiRequest } from '../../services/api'
import StaffOrdersSection from './components/StaffOrdersSection'
import StaffProductsSection from './components/StaffProductsSection'

interface StaffStore {
  membershipId: string
  store: {
    id: string
    name: string
    logo: string | null
    address: string
  }
  permissions: string[]
}

interface StaffStoresResponse {
  success: boolean
  data: {
    stores: StaffStore[]
    total: number
  }
}

type WorkspaceSection =
  | 'overview'
  | 'orders'
  | 'products'
  | 'inventory'
  | 'reports'
  | 'profile'

const permissionGroups = {
  orders: [
    'ORDERS_VIEW',
    'ORDERS_ACCEPT',
    'ORDERS_REJECT',
    'ORDERS_UPDATE_STATUS',
    'ORDERS_CANCEL',
  ],
  products: [
    'PRODUCTS_VIEW',
    'PRODUCTS_CREATE',
    'PRODUCTS_UPDATE',
    'PRODUCTS_DELETE',
  ],
  inventory: ['INVENTORY_VIEW', 'INVENTORY_MANAGE'],
  reports: ['REPORTS_VIEW'],
}

const sectionDetails: Record<
  Exclude<WorkspaceSection, 'overview' | 'profile'>,
  { title: string; description: string }
> = {
  orders: {
    title: 'Order Management',
    description: 'Review and manage orders from your assigned store.',
  },
  products: {
    title: 'Product Management',
    description: 'Manage your store products and product information.',
  },
  inventory: {
    title: 'Inventory Management',
    description: 'Monitor and manage your store inventory.',
  },
  reports: {
    title: 'Store Reports',
    description: 'Review reports and store performance information.',
  },
}

export default function StaffWorkspacePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [stores, setStores] = useState<StaffStore[]>([])
  const [selectedStore, setSelectedStore] = useState<StaffStore | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeSection, setActiveSection] =
    useState<WorkspaceSection>('overview')
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [storeMenuOpen, setStoreMenuOpen] = useState(false)

  async function loadStores() {
    setLoading(true)
    setError('')

    try {
      const response = await apiRequest<StaffStoresResponse>(
        '/staff/me/stores',
      )

      const assignedStores = response.data.stores

      setStores(assignedStores)

      setSelectedStore((current) => {
        if (!current) return assignedStores[0] ?? null

        return (
          assignedStores.find(
            (item) => item.store.id === current.store.id,
          ) ?? assignedStores[0] ?? null
        )
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your assigned stores.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadStores()
  }, [])

function handleLogout() {
  logout()
  navigate('/merchant/login', { replace: true })
}

  const hasPermission = (permission: string) =>
    selectedStore?.permissions.includes(permission) ?? false

  const visibleSections = useMemo(() => {
    return [
      {
        id: 'orders' as const,
        label: 'Orders',
        description: 'Manage customer orders',
        icon: ShoppingBag,
        visible: permissionGroups.orders.some(hasPermission),
      },
      {
        id: 'products' as const,
        label: 'Products',
        description: 'Manage store products',
        icon: Package,
        visible: permissionGroups.products.some(hasPermission),
      },
      {
        id: 'inventory' as const,
        label: 'Inventory',
        description: 'Manage stock and inventory',
        icon: Warehouse,
        visible: permissionGroups.inventory.some(hasPermission),
      },
      {
        id: 'reports' as const,
        label: 'Reports',
        description: 'View store reports',
        icon: ChartNoAxesCombined,
        visible: permissionGroups.reports.some(hasPermission),
      },
    ].filter((item) => item.visible)
  }, [selectedStore])

  function openSection(section: WorkspaceSection) {
    setActiveSection(section)
    setMobileSidebarOpen(false)
  }

  const firstName = user?.firstName || 'Staff'
  const fullName =
    `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'Staff Member'

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8FC]">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#102A4C] shadow-lg">
            <RefreshCw className="h-6 w-6 animate-spin text-white" />
          </div>
          <p className="mt-5 text-sm font-semibold text-[#102A4C]">
            Preparing your workspace
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Please wait while we load your store access.
          </p>
        </div>
      </div>
    )
  }

  const sidebarContent = (
    <>
      <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2878E5] shadow-lg shadow-blue-950/30">
          <Store className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white">
            MOVO <span className="text-[#FF9F43]">GO</span>
          </h1>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Store Management
          </p>
        </div>
      </div>

      {selectedStore && (
        <div className="border-b border-white/10 p-4">
          <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Current store
          </p>

          <button
            type="button"
            onClick={() => setStoreMenuOpen(!storeMenuOpen)}
            className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] p-3 text-left transition hover:bg-white/10"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/10">
              {selectedStore.store.logo ? (
                <img
                  src={selectedStore.store.logo}
                  alt={selectedStore.store.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Building2 className="h-5 w-5 text-[#FF9F43]" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {selectedStore.store.name}
              </p>
              <p className="text-xs text-slate-400">
                {selectedStore.permissions.length} permissions
              </p>
            </div>

            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-400 transition ${
                storeMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {storeMenuOpen && (
            <div className="mt-2 space-y-1 rounded-xl border border-white/10 bg-[#183858] p-2">
              {stores.map((item) => (
                <button
                  type="button"
                  key={item.membershipId}
                  onClick={() => {
                    setSelectedStore(item)
                    setActiveSection('overview')
                    setStoreMenuOpen(false)
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                    selectedStore.store.id === item.store.id
                      ? 'bg-[#2878E5] text-white'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Store className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{item.store.name}</span>
                  {selectedStore.store.id === item.store.id && (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => openSection('overview')}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
              activeSection === 'overview'
                ? 'bg-[#2878E5] text-white shadow-lg shadow-blue-950/30'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <LayoutDashboard className="h-[19px] w-[19px]" />
            Overview
            {activeSection === 'overview' && (
              <ChevronRight className="ml-auto h-4 w-4" />
            )}
          </button>

          {visibleSections.map((item) => {
            const Icon = item.icon
            const active = activeSection === item.id

            return (
              <button
                type="button"
                key={item.id}
                onClick={() => openSection(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#2878E5] text-white shadow-lg shadow-blue-950/30'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                {item.label}
                {active && (
                  <ChevronRight className="ml-auto h-4 w-4" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Account
        </div>

        <button
          type="button"
          onClick={() => openSection('profile')}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${
            activeSection === 'profile'
              ? 'bg-[#2878E5] text-white'
              : 'text-slate-300 hover:bg-white/10 hover:text-white'
          }`}
        >
          <UserRound className="h-[19px] w-[19px]" />
          My Profile
        </button>

        <div className="mt-2">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-300 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut className="h-[19px] w-[19px]" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-white/[0.06] p-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#FF9F43]" />
            <span className="text-xs font-semibold text-slate-200">
              Secure Staff Access
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
            Your workspace is limited to your assigned store permissions.
          </p>
        </div>
      </div>
    </>
  )

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-[#102A4C]">
      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#102A4C] transition-transform duration-300 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="absolute right-3 top-5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {sidebarContent}
      </aside>

      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-[#102A4C] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-400">
                MOVO GO / Staff Workspace
              </p>
              <h2 className="truncate text-sm font-bold text-[#102A4C] sm:text-base">
                {activeSection === 'overview'
                  ? 'Dashboard Overview'
                  : activeSection === 'profile'
                    ? 'My Profile'
                    : sectionDetails[activeSection].title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-[#102A4C]">{fullName}</p>
              <p className="text-[11px] text-slate-400">Store Staff</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102A4C] text-sm font-bold text-white shadow-sm">
              {firstName.charAt(0).toUpperCase()}
              {(user?.lastName?.charAt(0) ?? '').toUpperCase()}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] p-4 sm:p-7 lg:p-9">
          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={() => void loadStores()}
                className="flex items-center gap-2 text-sm font-bold text-red-700 hover:underline"
              >
                <RefreshCw className="h-4 w-4" />
                Try again
              </button>
            </div>
          )}

          {!error && stores.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
                <Store className="h-8 w-8 text-[#2878E5]" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-[#102A4C]">
                No Active Store Assignments
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
                Your account does not currently have an active Store Staff
                membership. Please contact your store owner.
              </p>
            </div>
          )}

          {selectedStore && (
            <>
              {activeSection === 'overview' && (
                <>
                  <div className="mb-8 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
                    <div>
                      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2878E5]">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        Staff workspace active
                      </div>
                      <h1 className="text-2xl font-extrabold tracking-tight text-[#102A4C] sm:text-3xl">
                        Welcome back, {firstName}.
                      </h1>
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
                        Manage your assigned store operations from one
                        centralized workspace.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
                        <Store className="h-5 w-5 text-[#FF9F43]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Active store
                        </p>
                        <p className="max-w-[220px] truncate text-sm font-bold text-[#102A4C]">
                          {selectedStore.store.name}
                        </p>
                      </div>
                    </div>
                  </div>

                  <section className="relative mb-8 overflow-hidden rounded-3xl bg-[#102A4C] p-6 shadow-xl shadow-blue-950/10 sm:p-8">
                    <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border-[35px] border-white/[0.04]" />
                    <div className="pointer-events-none absolute -bottom-32 right-40 h-64 w-64 rounded-full bg-[#2878E5]/20 blur-3xl" />

                    <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
                      <div className="max-w-2xl">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                          Your assigned workspace
                        </p>
                        <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
                          {selectedStore.store.name}
                        </h2>
                        <div className="mt-3 flex items-start gap-2 text-sm text-blue-100">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9F43]" />
                          <span>{selectedStore.store.address}</span>
                        </div>
                        <p className="mt-5 max-w-xl text-sm leading-relaxed text-blue-100/80">
                          Your access is configured by your store owner.
                          Available workspace sections are based on your
                          assigned permissions.
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-sm">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2878E5]">
                          <ShieldCheck className="h-7 w-7 text-white" />
                        </div>
                        <div>
                          <p className="text-3xl font-extrabold text-white">
                            {selectedStore.permissions.length}
                          </p>
                          <p className="mt-1 text-xs font-medium text-blue-100">
                            Assigned permissions
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-[#102A4C]">
                        Workspace Modules
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Access the store functions assigned to your account.
                      </p>
                    </div>
                    <span className="hidden rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500 sm:inline-flex">
                      {visibleSections.length} available modules
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {visibleSections.map((item) => {
                      const Icon = item.icon

                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => openSection(item.id)}
                          className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-950/[0.06]"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2878E5] transition group-hover:bg-[#2878E5] group-hover:text-white">
                              <Icon className="h-6 w-6" />
                            </div>
                            <ArrowUpRight className="h-5 w-5 text-slate-300 transition group-hover:text-[#2878E5]" />
                          </div>
                          <h4 className="mt-5 font-bold text-[#102A4C]">
                            {item.label}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            {item.description}
                          </p>
                          <div className="mt-5 flex items-center gap-2 text-xs font-bold text-[#2878E5]">
                            Open module
                            <ChevronRight className="h-3.5 w-3.5" />
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  <div className="mt-8 grid gap-5 xl:grid-cols-3">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50">
                          <ShieldCheck className="h-5 w-5 text-[#FF9F43]" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[#102A4C]">
                            Your Access Permissions
                          </h3>
                          <p className="text-xs text-slate-500">
                            Permissions assigned to your account for this store.
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {selectedStore.permissions.map((permission) => (
                          <span
                            key={permission}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-[11px] font-bold text-[#2878E5]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {permission.replaceAll('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                        <LockKeyhole className="h-5 w-5 text-emerald-600" />
                      </div>
                      <h3 className="mt-4 font-bold text-[#102A4C]">
                        Account Security
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-500">
                        Your store access is restricted to the permissions
                        assigned by the store owner.
                      </p>
                      <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" />
                        Access configured
                      </div>
                    </section>
                  </div>
                </>
              )}

              {activeSection === 'orders' && selectedStore && (
                <StaffOrdersSection
                    storeId={selectedStore.store.id}
                    permissions={selectedStore.permissions}
                />
                )}

                {activeSection === 'products' && selectedStore && (
                <StaffProductsSection
                    storeId={selectedStore.store.id}
                    permissions={selectedStore.permissions}
                />
                )}

                {activeSection !== 'overview' &&
                activeSection !== 'profile' &&
                activeSection !== 'orders' &&
                activeSection !== 'products' && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h1 className="text-2xl font-extrabold text-[#102A4C]">
                        {sectionDetails[activeSection].title}
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        {sectionDetails[activeSection].description}
                    </p>

                    <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6">
                        <p className="font-semibold text-[#102A4C]">
                        Module interface
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        The operational interface and connected data will be implemented in this module next.
                        </p>
                    </div>
                    </section>
                )}
              {activeSection === 'profile' && (
                <section className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#102A4C] text-xl font-bold text-white">
                      {firstName.charAt(0).toUpperCase()}
                      {(user?.lastName?.charAt(0) ?? '').toUpperCase()}
                    </div>
                    <div>
                      <h1 className="text-xl font-extrabold text-[#102A4C]">
                        {fullName}
                      </h1>
                      <p className="mt-1 text-sm text-slate-500">
                        Store Staff Account
                      </p>
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Assigned store
                      </p>
                      <p className="mt-2 font-bold text-[#102A4C]">
                        {selectedStore.store.name}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Store address
                      </p>
                      <p className="mt-2 text-sm font-medium text-[#102A4C]">
                        {selectedStore.store.address}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Permissions
                      </p>
                      <p className="mt-2 font-bold text-[#102A4C]">
                        {selectedStore.permissions.length} assigned
                      </p>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          <footer className="mt-10 border-t border-slate-200 py-6">
            <div className="flex flex-col justify-between gap-2 text-xs text-slate-400 sm:flex-row sm:items-center">
              <p>
                © {new Date().getFullYear()} MOVO GO. All rights reserved.
              </p>
              <p>Staff Management Workspace</p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}
