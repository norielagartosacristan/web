
import {
  TrendingUp,
  ClipboardList,
  Package,
  Boxes,
  Store,
  ShoppingBag,
  ArrowUpRight,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/auth/AuthContext'

export default function MerchantDashboardPage() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#2878E5]">
              MERCHANT OVERVIEW
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#102A4C] sm:text-3xl">
              Welcome back, {user?.firstName || 'Merchant'}!
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here's what's happening with your business today.
            </p>
          </div>

          <Link
            to="/merchant/stores"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D65C5]"
          >
            <Store size={17} />
            Manage Stores
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#102A4C]">
            Business Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your merchant activity at a glance.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Sales"
            value="₱0.00"
            subtitle="Sales overview"
            icon={TrendingUp}
            accent="blue"
          />

          <StatCard
            title="Total Orders"
            value="0"
            subtitle="Orders received"
            icon={ClipboardList}
            accent="orange"
          />

          <StatCard
            title="Products"
            value="—"
            subtitle="Catalog overview"
            icon={Package}
            accent="navy"
          />

          <StatCard
            title="Inventory"
            value="—"
            subtitle="Stock overview"
            icon={Boxes}
            accent="blue"
          />
        </div>
      </section>

      {/* Dashboard Sections */}
      <section className="grid gap-6 xl:grid-cols-2">
        {/* Quick Actions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-[#102A4C]">
              Quick Actions
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your store operations.
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <QuickAction
              to="/merchant/products"
              icon={Package}
              label="Manage Products"
              description="Add and update products"
            />

            <QuickAction
              to="/merchant/orders"
              icon={ShoppingBag}
              label="View Orders"
              description="Review customer orders"
            />

            <QuickAction
              to="/merchant/stores"
              icon={Store}
              label="My Stores"
              description="Manage store information"
            />

            <QuickAction
              to="/merchant/products"
              icon={Boxes}
              label="Product Stock"
              description="Review product quantities"
            />
          </div>
        </div>

        {/* Getting Started */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#102A4C]">
            Getting Started
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Keep your merchant business up to date.
          </p>

          <div className="mt-6 space-y-5">
            <GettingStartedItem
              icon={Store}
              title="Manage your store"
              description="Update your store information and details."
            />

            <GettingStartedItem
              icon={Package}
              title="Manage your products"
              description="Add products, update prices and manage stock."
            />

            <GettingStartedItem
              icon={ShoppingBag}
              title="Handle customer orders"
              description="Review and process incoming orders."
            />
          </div>
        </div>
      </section>

      {/* Footer note */}
      <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-5 py-4">
        <p className="text-sm text-[#102A4C]">
          <span className="font-semibold">MOVO GO Merchant Center</span>
          {' '}— Your tools for managing your local business.
        </p>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
}: {
  title: string
  value: string
  subtitle: string
  icon: LucideIcon
  accent: 'blue' | 'orange' | 'navy'
}) {
  const accentStyles = {
    blue: 'bg-blue-50 text-[#2878E5]',
    orange: 'bg-orange-50 text-[#FF9F43]',
    navy: 'bg-slate-100 text-[#102A4C]',
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`rounded-xl p-3 ${accentStyles[accent]}`}>
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-5 text-2xl font-bold tracking-tight text-[#102A4C]">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}

function QuickAction({
  to,
  icon: Icon,
  label,
  description,
}: {
  to: string
  icon: LucideIcon
  label: string
  description: string
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-[#2878E5] hover:bg-blue-50/50"
    >
      <div className="rounded-xl bg-slate-100 p-3 text-[#102A4C] transition group-hover:bg-blue-100 group-hover:text-[#2878E5]">
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#102A4C]">
          {label}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <ArrowUpRight
        size={17}
        className="text-slate-400 transition group-hover:text-[#2878E5]"
      />
    </Link>
  )
}

function GettingStartedItem({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  description: string
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="rounded-xl bg-blue-50 p-3 text-[#2878E5]">
        <Icon size={20} />
      </div>

      <div>
        <p className="text-sm font-semibold text-[#102A4C]">
          {title}
        </p>

        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
    </div>
  )
}
