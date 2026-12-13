
import { useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Store,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/auth/AuthContext'

interface MerchantLayoutProps {
  children: ReactNode
}

const navigation = [
  {
    label: 'WORKSPACE',
    items: [
      {
        name: 'Overview',
        path: '/merchant/dashboard',
        icon: LayoutDashboard,
      },
      {
        name: 'Orders',
        path: '/merchant/orders',
        icon: ShoppingBag,
      },
      {
        name: 'Products',
        path: '/merchant/products',
        icon: Package,
      },
      {
        name: 'My Stores',
        path: '/merchant/stores',
        icon: Store,
      },
      {
        name: 'Staff Management',
        path: '/merchant/staff',
        icon: Users,
      },
    ],
  },
]

export default function MerchantLayout({
  children,
}: MerchantLayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const currentPage =
    navigation
      .flatMap((group) => group.items)
      .find((item) => item.path === location.pathname)?.name ||
    'Merchant Portal'

  const sidebarWidth = sidebarCollapsed ? 'lg:w-[82px]' : 'lg:w-[260px]'

  const initials =
    `${user?.firstName?.charAt(0) || ''}${user?.lastName?.charAt(0) || ''}` ||
    'M'

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#F5F8FC] text-slate-800">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          bg-[#102A4C] text-white
          transition-all duration-300
          ${sidebarWidth}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link
            to="/merchant/dashboard"
            onClick={() => setMobileOpen(false)}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2878E5] font-black text-white shadow-lg">
              M
            </div>

            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="text-lg font-extrabold tracking-tight">
                  MOVO <span className="text-[#FF9F43]">GO</span>
                </div>
                <div className="text-[9px] font-semibold tracking-[0.2em] text-slate-400">
                  MERCHANT CENTER
                </div>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
          {navigation.map((group) => (
            <div key={group.label}>
              {!sidebarCollapsed && (
                <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400">
                  {group.label}
                </p>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = location.pathname === item.path

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      title={sidebarCollapsed ? item.name : undefined}
                      className={`
                        group flex items-center gap-3 rounded-xl
                        px-3 py-3 text-[13px] font-medium
                        transition-all duration-200
                        ${
                          active
                            ? 'bg-[#2878E5] text-white shadow-lg shadow-blue-950/20'
                            : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                        }
                        ${sidebarCollapsed ? 'justify-center' : ''}
                      `}
                    >
                      <Icon
                        size={19}
                        strokeWidth={active ? 2.4 : 1.8}
                        className="shrink-0"
                      />

                      {!sidebarCollapsed && <span>{item.name}</span>}

                      {active && !sidebarCollapsed && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#FF9F43]" />
                      )}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/10 p-3">
          <Link
            to="/"
            title="Visit marketplace"
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-white/[0.07] hover:text-white ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <ExternalLink size={18} />
            {!sidebarCollapsed && <span>Visit Marketplace</span>}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className={`mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-red-500/10 hover:text-red-300 ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut size={18} />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            className="mt-2 hidden w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-xs text-slate-400 transition hover:bg-white/[0.07] hover:text-white lg:flex"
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

      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-[82px]' : 'lg:ml-[260px]'
        }`}
      >
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-400">
                MOVO GO / Merchant Workspace
              </p>
              <h1 className="truncate text-sm font-bold text-[#102A4C] sm:text-base">
                {currentPage}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#102A4C] text-xs font-bold text-white">
              {initials}
            </div>

            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[150px] truncate text-xs font-bold text-slate-800">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[10px] font-medium text-slate-400">
                Merchant Account
              </p>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        <footer className="border-t border-slate-200/80 px-6 py-5 text-center text-[11px] text-slate-400">
          MOVO GO Merchant Center
          <span className="mx-2">·</span>
          Ragay, Camarines Sur
        </footer>
      </div>
    </div>
  )
}
