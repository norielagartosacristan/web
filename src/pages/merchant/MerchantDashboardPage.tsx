
import {
  LayoutDashboard,
  Store,
  Package,
  Boxes,
  ShoppingBag,
  UserRound,
  LogOut,
  Menu,
  X,
  TrendingUp,
  ClipboardList,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/auth/AuthContext'

const navigation = [
  { label: 'Dashboard', path: '/merchant/dashboard', icon: LayoutDashboard },
  { label: 'My Stores', path: '/merchant/stores', icon: Store },
  { label: 'Products', path: '/merchant/products', icon: Package },
  { label: 'Inventory', path: '/merchant/inventory', icon: Boxes },
  { label: 'Orders', path: '/merchant/orders', icon: ShoppingBag },
  { label: 'Account', path: '/merchant/account', icon: UserRound },
]

export default function MerchantDashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const { user, logout } = useAuth()

  const displayName = user
    ? `${user.firstName} ${user.lastName}`
    : 'Merchant'

  return (
    <div className="min-h-screen bg-slate-50">
      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white shadow-sm transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b px-6">
          <div>
            <h1 className="text-2xl font-extrabold text-orange-600">
              BayanDrop
            </h1>
            <p className="text-xs text-slate-500">Merchant Center</p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          {navigation.map((item) => {
            const Icon = item.icon
            const active = location.pathname === item.path

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon size={19} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="border-t p-4">
          <div className="mb-3 rounded-xl bg-slate-50 p-3">
            <p className="truncate text-sm font-semibold text-slate-800">
              {displayName}
            </p>
            <p className="text-xs text-slate-500">Merchant Account</p>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={19} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Merchant Dashboard
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your BayanDrop business
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm font-semibold text-slate-800">
              {displayName}
            </p>
            <p className="text-xs text-slate-500">Merchant</p>
          </div>
        </header>

        <main className="p-5 md:p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {user?.firstName || 'Merchant'}!
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Here's what's happening with your business today.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Sales"
              value="₱0.00"
              subtitle="Sales overview"
              icon={TrendingUp}
            />
            <StatCard
              title="Total Orders"
              value="0"
              subtitle="Orders received"
              icon={ClipboardList}
            />
            <StatCard
              title="Products"
              value="—"
              subtitle="Catalog overview"
              icon={Package}
            />
            <StatCard
              title="Inventory"
              value="—"
              subtitle="Stock overview"
              icon={Boxes}
            />
          </div>

          <div className="mt-8 grid gap-6 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold text-slate-900">Quick Actions</h3>
              <p className="mt-1 text-sm text-slate-500">
                Manage your store operations.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <QuickAction
                  to="/merchant/products"
                  icon={Package}
                  label="Manage Products"
                />
                <QuickAction
                  to="/merchant/inventory"
                  icon={Boxes}
                  label="Manage Inventory"
                />
                <QuickAction
                  to="/merchant/orders"
                  icon={ShoppingBag}
                  label="View Orders"
                />
                <QuickAction
                  to="/merchant/stores"
                  icon={Store}
                  label="My Stores"
                />
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold text-slate-900">Getting Started</h3>
              <p className="mt-1 text-sm text-slate-500">
                Keep your merchant business up to date.
              </p>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Store className="mt-0.5 text-orange-500" size={20} />
                  <div>
                    <p className="font-semibold text-slate-800">
                      Manage your store
                    </p>
                    <p className="text-slate-500">
                      Update your store information and details.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Package className="mt-0.5 text-orange-500" size={20} />
                  <div>
                    <p className="font-semibold text-slate-800">
                      Manage your products
                    </p>
                    <p className="text-slate-500">
                      Add products, update prices and manage stock.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShoppingBag className="mt-0.5 text-orange-500" size={20} />
                  <div>
                    <p className="font-semibold text-slate-800">
                      Handle customer orders
                    </p>
                    <p className="text-slate-500">
                      Review and process incoming orders.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

import type { LucideIcon } from 'lucide-react'

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
}: {
  title: string
  value: string
  subtitle: string
  icon: LucideIcon
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}

function QuickAction({
  to,
  icon: Icon,
  label,
}: {
  to: string
  icon: LucideIcon
  label: string
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl border border-slate-200 p-4 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
    >
      <Icon size={19} />
      {label}
    </Link>
  )
}
