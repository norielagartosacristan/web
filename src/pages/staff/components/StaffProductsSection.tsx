
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  RefreshCw,
  Package,
  Plus,
  AlertCircle,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'

type ProductStatus =
  | 'DRAFT'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'OUT_OF_STOCK'

interface StaffProduct {
  id: string
  name: string
  description: string | null
  sku: string | null
  price: number | string
  stock: number
  image: string | null
  status: ProductStatus
  category: {
    id: string
    name: string
  } | null
  createdAt: string
  updatedAt: string
}

interface ProductsResponse {
  success: boolean
  data: {
    products: StaffProduct[]
    total: number
  }
}

interface Props {
  storeId: string
  permissions: string[]
}

const statusStyles: Record<ProductStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-600',
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  INACTIVE: 'bg-amber-50 text-amber-700',
  OUT_OF_STOCK: 'bg-red-50 text-red-700',
}

export default function StaffProductsSection({
  storeId,
  permissions,
}: Props) {
  const [products, setProducts] = useState<StaffProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const canCreate = permissions.includes('PRODUCTS_CREATE')

  async function loadProducts(isRefresh = false) {
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }

    setError('')

    try {
      const response = await apiRequest<ProductsResponse>(
        `/staff/stores/${storeId}/products`,
      )

      setProducts(response.data.products)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load store products.',
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    void loadProducts()
  }, [storeId])

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesSearch =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        (product.sku ?? '').toLowerCase().includes(keyword) ||
        (product.category?.name ?? '').toLowerCase().includes(keyword)

      const matchesStatus =
        statusFilter === 'ALL' ||
        product.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [products, search, statusFilter])

  const counts = useMemo(() => ({
    ALL: products.length,
    ACTIVE: products.filter((p) => p.status === 'ACTIVE').length,
    DRAFT: products.filter((p) => p.status === 'DRAFT').length,
    INACTIVE: products.filter((p) => p.status === 'INACTIVE').length,
    OUT_OF_STOCK: products.filter(
      (p) => p.status === 'OUT_OF_STOCK',
    ).length,
  }), [products])

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="text-center">
          <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#2878E5]" />
          <p className="mt-3 text-sm text-slate-500">
            Loading products...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102A4C]">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your store products and product information.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadProducts(true)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#102A4C] hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>

          {canCreate && (
            <button
              type="button"
              disabled
              title="Add Product form will be implemented next."
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white opacity-70"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="text-sm font-semibold text-red-700">
              Unable to load products
            </p>
            <p className="mt-1 text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadProducts()}
              className="mt-2 text-sm font-bold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {([
          ['ALL', 'All Products'],
          ['ACTIVE', 'Active'],
          ['DRAFT', 'Draft'],
          ['INACTIVE', 'Inactive'],
          ['OUT_OF_STOCK', 'Out of Stock'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setStatusFilter(key)}
            className={`rounded-2xl border p-4 text-left transition ${
              statusFilter === key
                ? 'border-[#2878E5] bg-blue-50'
                : 'border-slate-200 bg-white hover:border-blue-200'
            }`}
          >
            <p className="text-xs font-semibold text-slate-500">
              {label}
            </p>
            <p className="mt-2 text-2xl font-extrabold text-[#102A4C]">
              {counts[key]}
            </p>
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#102A4C]">
              Store Products
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredProducts.length} product(s) displayed
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {!error && filteredProducts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 font-bold text-[#102A4C]">
              No products found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try another search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package className="h-5 w-5 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#102A4C]">
                            {product.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {product.sku || 'No SKU'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {product.category?.name || 'Uncategorized'}
                    </td>

                    <td className="px-5 py-4 text-sm font-bold text-[#102A4C]">
                      ₱{Number(product.price).toLocaleString('en-PH', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#102A4C]">
                      {product.stock}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-bold ${statusStyles[product.status]}`}
                      >
                        {product.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
