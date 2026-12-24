
import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  Store,
  Users,
  Bike,
  MapPinned,
  Wallet,
  BarChart3,
  Bell,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  PackageCheck,
  Search,
  Building2,
  Truck,
  Settings,
  FolderOpen,
  Mail,
} from 'lucide-react'
import { useInternalAuth } from '../../context/internal-auth/InternalAuthContext'


interface AdminLayoutProps {
  children: ReactNode
}

const navigation = [
  {
    label: 'OVERVIEW',
    items: [
      {
        name: 'Dashboard',
        path: '/admin/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      {
        name: 'Orders',
        path: '/admin/orders',
        icon: ShoppingBag,
      },
      {
        name: 'Dispatch Center',
        path: '/admin/dispatch',
        icon: PackageCheck,
      },
    ],
  },
  {
    label: 'MANAGEMENT',
    items: [
      {
        name: 'Stores',
        path: '/admin/stores',
        icon: Store,
      },
      {
        name: 'Product Categories',
        path: '/admin/product-categories',
        icon: FolderOpen,
      },
      {
        name: 'Customers',
        path: '/admin/customers',
        icon: Users,
      },
      {
        name: 'Merchants',
        path: '/admin/merchants',
        icon: Users,
      },
      {
        name: 'Rider Fleet',
        path: '/admin/riders',
        icon: Bike,
      },
      {
        name: 'Delivery Zones',
        path: '/admin/delivery-coverage',
        icon: MapPinned,
      },
      {
        name: 'Delivery Settings',
        path: '/admin/delivery-settings',
        icon: Settings,
      },
      {
        name: 'Fleet Owners',
        path: '/admin/fleet-owners',
        icon: Building2,
      },
      {
        name: 'Delivery Batches',
        path: '/admin/fleet-batches',
        icon: Truck,
      },
     {
        name: 'Vehicle Types',
        path: '/admin/vehicle-types',
        icon: Truck,
      },
      {
        name: 'Fleet Vehicles',
        path: '/admin/fleet-vehicles',
        icon: Truck,
      },
      {
        name: 'Delivery Services',
        path: '/admin/delivery-service-types',
        icon: Truck,
      },
    ],
  },
  {
    label: 'FINANCE & INSIGHTS',
    items: [
      {
        name: 'COD & Payments',
        path: '/admin/payments',
        icon: Wallet,
      },
      {
        name: 'Earnings',
        path: '/admin/earnings',
        icon: Wallet,
        },
      {
        name: 'Reports',
        path: '/admin/reports',
        icon: BarChart3,
      },
    ],
  },
  {
  label: 'SYSTEM',
  items: [
    {
      name: 'Email Configuration',
      path: '/admin/email-settings',
      icon: Settings,
    },
    {
      name: 'Email Logs',
      path: '/admin/email-logs',
      icon: Mail,
    },
  ],
},
]

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useInternalAuth()
  const visibleNavigation =
  user && ['SUPER_ADMIN', 'MOVO_ADMIN'].includes(user.role)
    ? [
        ...navigation,
        {
          label: 'TEAM MANAGEMENT',
          items: [
            {
              name: 'MOVO Employees',
              path: '/admin/employees',
              icon: Users,
            },
          ],
        },
      ]
    : navigation

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

 const currentPage =
  visibleNavigation
    .flatMap((group) => group.items)
    .find((item) => location.pathname === item.path)?.name ||
  'Admin Portal'

  function isActive(path: string) {
    return location.pathname === path
  }

  const sidebarWidth = sidebarCollapsed ? 'w-[82px]' : 'w-[260px]'

  function handleLogout() {
  logout()
  navigate('/admin/login', { replace: true })
}

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-800">

      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          bg-[#111827] text-white
          transition-all duration-300
          ${sidebarWidth}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${sidebarCollapsed ? 'lg:w-[82px]' : 'lg:w-[260px]'}
        `}
      >
        {/* Brand */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.07] px-5">
          <Link
            to="/admin/dashboard"
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500 shadow-lg shadow-orange-500/20">
              <PackageCheck size={23} className="text-white" />
            </div>

            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-lg font-extrabold tracking-tight">
                  MOVO
                </div>
                <div className="text-[9px] font-semibold tracking-[0.2em] text-slate-400">
                  ADMIN CONSOLE
                </div>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
          {visibleNavigation.map((group) => (
            <div key={group.label}>
              {!sidebarCollapsed && (
                <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-500">
                  {group.label}
                </p>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.path)

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      title={sidebarCollapsed ? item.name : undefined}
                      className={`
                        group relative flex items-center gap-3 rounded-xl
                        px-3 py-3 text-[13px] font-medium
                        transition-all duration-200
                        ${
                          active
                            ? 'bg-orange-500 text-white shadow-lg shadow-orange-950/20'
                            : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                        }
                        ${sidebarCollapsed ? 'justify-center' : ''}
                      `}
                    >
                      <Icon
                        size={19}
                        strokeWidth={active ? 2.4 : 1.8}
                        className="shrink-0"
                      />

                      {!sidebarCollapsed && (
                        <span>{item.name}</span>
                      )}

                      {active && !sidebarCollapsed && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="shrink-0 border-t border-white/[0.07] p-3">
          <Link
            to="/"
            title="Visit customer website"
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-white/[0.06] hover:text-white ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut size={18} />
            {!sidebarCollapsed && <span>Back to Website</span>}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            className="mt-2 hidden w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] py-2.5 text-xs text-slate-400 transition hover:bg-white/[0.06] hover:text-white lg:flex"
          >
            {sidebarCollapsed ? (
              <ChevronRight size={17} />
            ) : (
              <>
                <ChevronLeft size={17} />
                Collapse Sidebar
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-[82px]' : 'lg:ml-[260px]'
        }`}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                MOVO / Administration
              </div>
              <h1 className="truncate text-sm font-bold text-slate-800 sm:text-base">
                {currentPage}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-400 md:flex">
              <Search size={15} />
              <span>Admin workspace</span>
            </div>

            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
            >
              <Bell size={18} />
            </button>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-xs font-bold text-white">
                {user?.firstName?.charAt(0) || 'A'}
                {user?.lastName?.charAt(0) || ''}
              </div>

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-[130px] truncate text-xs font-bold text-slate-800">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[10px] font-medium text-slate-400">
                  {user?.role === 'SUPER_ADMIN'
                    ? 'Super Administrator'
                    : 'Administrator'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200/80 px-6 py-5 text-center text-[11px] text-slate-400">
          MOVO GO Administration Console
          <span className="mx-2">Â·</span>
          Ragay, Camarines Sur
        </footer>
      </div>
    </div>
  )
}
