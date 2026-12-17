import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  FolderOpen,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react'
import { apiRequest } from '../../../services/api'
import { useInternalAuth } from '../../../context/internal-auth/InternalAuthContext'

interface ProductCategory {
  id: string
  name: string
  slug: string
  image: string | null
  isActive: boolean
  createdAt: string
  _count: {
    products: number
  }
}

interface CategoryListResponse {
  success: boolean
  data: {
    categories: ProductCategory[]
    total: number
  }
}

interface CategoryMutationResponse {
  success: boolean
  message?: string
  data: ProductCategory
}

export default function ProductCategoriesPage() {
  const { user } = useInternalAuth()

  const isAdmin =
    user?.role === 'SUPER_ADMIN' || user?.role === 'MOVO_ADMIN'

  const permissions =
    user?.movoEmployeeProfile?.permissions.map(
      (item) => item.permission.key,
    ) ?? []

  const canView =
    isAdmin || permissions.includes('PRODUCT_CATEGORIES_VIEW')

  const canManage =
    isAdmin || permissions.includes('PRODUCT_CATEGORIES_MANAGE')

  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [showInactive, setShowInactive] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] =
    useState<ProductCategory | null>(null)
  const [name, setName] = useState('')
  const [image, setImage] = useState('')
  const [isActive, setIsActive] = useState(true)

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await apiRequest<CategoryListResponse>(
        '/admin/product-categories',
        {},
        'internal',
      )

      setCategories(response.data.categories)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load product categories.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (canView) {
      void loadCategories()
    } else {
      setLoading(false)
    }
  }, [canView, loadCategories])

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase()

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query)

      const matchesStatus = showInactive || category.isActive

      return matchesSearch && matchesStatus
    })
  }, [categories, search, showInactive])

  const activeCount = categories.filter((item) => item.isActive).length
  const inactiveCount = categories.length - activeCount

  function openCreateModal() {
    setEditingCategory(null)
    setName('')
    setImage('')
    setIsActive(true)
    setError('')
    setModalOpen(true)
  }

  function openEditModal(category: ProductCategory) {
    setEditingCategory(category)
    setName(category.name)
    setImage(category.image ?? '')
    setIsActive(category.isActive)
    setError('')
    setModalOpen(true)
  }

  async function saveCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError('Category name is required.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setMessage('')

      const payload = {
        name: trimmedName,
        image: image.trim() || null,
        ...(editingCategory ? { isActive } : {}),
      }

      if (editingCategory) {
        await apiRequest<CategoryMutationResponse>(
          `/admin/product-categories/${editingCategory.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          'internal',
        )
        setMessage('Product category updated successfully.')
      } else {
        await apiRequest<CategoryMutationResponse>(
          '/admin/product-categories',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          'internal',
        )
        setMessage('Product category created successfully.')
      }

      setModalOpen(false)
      await loadCategories()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save product category.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function toggleCategory(category: ProductCategory) {
    const action = category.isActive ? 'deactivate' : 'activate'

    if (!window.confirm(`Are you sure you want to ${action} "${category.name}"?`)) {
      return
    }

    try {
      setError('')
      setMessage('')

      await apiRequest<CategoryMutationResponse>(
        `/admin/product-categories/${category.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            isActive: !category.isActive,
          }),
        },
        'internal',
      )

      setMessage(
        `${category.name} ${category.isActive ? 'deactivated' : 'activated'} successfully.`,
      )

      await loadCategories()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update category status.',
      )
    }
  }

  if (!canView) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-3 text-red-700">
          <ShieldCheck size={22} />
          <div>
            <h2 className="font-semibold">Access Restricted</h2>
            <p className="mt-1 text-sm">
              You do not have permission to view product categories.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-orange-600">MOVO ADMIN</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Product Categories
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage the categories available across the MOVO marketplace.
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700"
          >
            <Plus size={18} />
            Add Category
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Categories</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {categories.length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Active Categories</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {activeCount}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Inactive Categories</p>
          <p className="mt-2 text-3xl font-bold text-gray-500">
            {inactiveCount}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(event) => setShowInactive(event.target.checked)}
              className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
            />
            Show inactive categories
          </label>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-gray-500">
            <Loader2 size={22} className="animate-spin" />
            Loading categories...
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <FolderOpen size={38} className="mx-auto text-gray-300" />
            <p className="mt-3 font-semibold text-gray-700">
              No categories found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Add a category or try a different search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Slug</th>
                  <th className="px-5 py-4 text-center">Products</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCategories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-orange-50 text-orange-600">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Tag size={19} />
                          )}
                        </div>
                        <span className="font-semibold text-gray-900">
                          {category.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-500">
                      {category.slug}
                    </td>
                    <td className="px-5 py-4 text-center font-medium text-gray-700">
                      {category._count.products}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          category.isActive
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(category)}
                              title="Edit category"
                              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => void toggleCategory(category)}
                              className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                                category.isActive
                                  ? 'border-red-200 text-red-600 hover:bg-red-50'
                                  : 'border-green-200 text-green-700 hover:bg-green-50'
                              }`}
                            >
                              {category.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
          Showing {filteredCategories.length} of {categories.length} categories
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingCategory ? 'Edit Category' : 'Add Category'}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Category information for the MOVO marketplace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={(event) => void saveCategory(event)} className="space-y-5 p-6">
              <div>
                <label htmlFor="categoryName" className="mb-2 block text-sm font-medium text-gray-700">
                  Category Name *
                </label>
                <input
                  id="categoryName"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  required
                  placeholder="e.g. Beverages"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label htmlFor="categoryImage" className="mb-2 block text-sm font-medium text-gray-700">
                  Image URL <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <input
                  id="categoryImage"
                  type="url"
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  placeholder="https://example.com/category.jpg"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              {editingCategory && (
                <label className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                    className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  />
                  Category is active
                </label>
              )}

              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
