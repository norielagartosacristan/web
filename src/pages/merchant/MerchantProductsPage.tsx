
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Package,
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  Boxes,

  Power,
} from 'lucide-react'
import { apiRequest, getAssetUrl } from '../../services/api'
import { useToast } from '../../components/ui/ToastProvider'

interface ProductCategory {
  id: string
  name: string
  slug: string
  image: string | null
  isActive: boolean
}

interface CategoriesResponse {
  success: boolean
  data: {
    categories: ProductCategory[]
    total: number
  }
}

interface MerchantStore {
  id: string
  name: string
  status: 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
}

type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK'

interface MerchantProduct {
  id: string
  storeId: string
  categoryId: string | null
    category: {
    id: string
    name: string
    slug: string
    image: string | null
  } | null
  name: string
  slug: string
  description: string | null
  sku: string | null
  barcode: string | null
  price: string | number
  stock: number
  image: string | null
  status: ProductStatus
  createdAt: string
  updatedAt?: string
}

interface StoresResponse {
  success: boolean
  data: { stores: MerchantStore[] }
}

interface ProductsResponse {
  success: boolean
  data: { products: MerchantProduct[] }
}

interface ProductResponse {
  success: boolean
  message: string
  data: { product: MerchantProduct }
}

interface ProductImageUploadResponse {
  success: boolean
  message: string
  data: {
    imageUrl: string
  }
}

interface StockResponse {
  success: boolean
  message: string
  data: {
    product: MerchantProduct
    transaction: {
      id: string
      type: string
      quantity: number
      previousStock: number
      newStock: number
    }
  }
}

interface BarcodeLookupResponse {
  success: boolean
  message: string
  data: {
    product: {
      barcode: string
      name: string
      description: string
      brand: string
      quantity: string
      categories: string
      image: string
      source: string
    }
  }
}

const emptyForm = {
  categoryId: '',
  name: '',
  description: '',
  sku: '',
  barcode: '',
  price: '',
  stock: '0',
  image: '',
}

const statusStyles: Record<ProductStatus, string> = {
  DRAFT: 'bg-amber-100 text-amber-800',
  ACTIVE: 'bg-green-100 text-green-800',
  INACTIVE: 'bg-gray-100 text-gray-700',
  OUT_OF_STOCK: 'bg-red-100 text-red-800',
}

export default function MerchantProductsPage() {
  const [stores, setStores] = useState<MerchantStore[]>([])
  const [selectedStoreId, setSelectedStoreId] = useState('')
  const [products, setProducts] = useState<MerchantProduct[]>([])
  const [categories, setCategories] = useState<ProductCategory[]>([])
const [loadingCategories, setLoadingCategories] = useState(false)
const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [loadingStores, setLoadingStores] = useState(true)
  const [loadingProducts, setLoadingProducts] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<MerchantProduct | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const [stockProduct, setStockProduct] = useState<MerchantProduct | null>(null)
  const [stockType, setStockType] = useState<'STOCK_IN' | 'STOCK_OUT'>('STOCK_IN')
  const [stockQuantity, setStockQuantity] = useState('1')
  const [stockReason, setStockReason] = useState('')
  const [stockSubmitting, setStockSubmitting] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [barcodeLookupLoading, setBarcodeLookupLoading] = useState(false)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
const [imagePreview, setImagePreview] = useState('')
const { toast } = useToast()
const imageInputRef = useRef<HTMLInputElement>(null)

useEffect(() => {
  if (!selectedImage) {
    setImagePreview('')
    return
  }

  const previewUrl = URL.createObjectURL(selectedImage)
  setImagePreview(previewUrl)

  return () => URL.revokeObjectURL(previewUrl)
}, [selectedImage])

  const activeStores = useMemo(
    () => stores.filter((store) => store.status === 'ACTIVE'),
    [stores],
  )

  const selectedStore = activeStores.find(
    (store) => store.id === selectedStoreId,
  )

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        (product.sku || '').toLowerCase().includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'ALL' || product.status === statusFilter

      const matchesCategory =
        categoryFilter === 'ALL' || product.categoryId === categoryFilter

      return matchesSearch && matchesStatus && matchesCategory
    })
  }, [products, search, statusFilter, categoryFilter])

  const loadStores = useCallback(async () => {
    setLoadingStores(true)
    setError('')

    try {
      const response = await apiRequest<StoresResponse>('/merchant/stores')
      const active = response.data.stores.filter(
        (store) => store.status === 'ACTIVE',
      )

      setStores(response.data.stores)
      setSelectedStoreId((current) => {
        if (active.some((store) => store.id === current)) return current
        return active[0]?.id || ''
      })
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load your stores.',
      )
    } finally {
      setLoadingStores(false)
    }
  }, [])

  const loadCategories = useCallback(async () => {
  setLoadingCategories(true)

  try {
    const response = await apiRequest<CategoriesResponse>(
      '/merchant/categories',
    )

    setCategories(
      response.data.categories.filter((category) => category.isActive),
    )
  } catch (err) {
    setCategories([])
    setError(
      err instanceof Error
        ? err.message
        : 'Unable to load product categories.',
    )
  } finally {
    setLoadingCategories(false)
  }
}, [])

  const loadProducts = useCallback(async (storeId: string) => {
    if (!storeId) {
      setProducts([])
      return
    }

    setLoadingProducts(true)
    setError('')

    try {
      const response = await apiRequest<ProductsResponse>(
        `/merchant/products/stores/${storeId}`,
      )
      setProducts(response.data.products)
    } catch (err) {
      setProducts([])
      setError(
        err instanceof Error ? err.message : 'Unable to load products.',
      )
    } finally {
      setLoadingProducts(false)
    }
  }, [])

  useEffect(() => {
    void loadStores()
  }, [loadStores])

  useEffect(() => {
  void loadCategories()
}, [loadCategories])

  useEffect(() => {
    if (selectedStoreId) {
      void loadProducts(selectedStoreId)
    } else {
      setProducts([])
    }
  }, [selectedStoreId, loadProducts])

  async function refreshPage() {
    setRefreshing(true)
    setError('')

    try {
      const response = await apiRequest<StoresResponse>('/merchant/stores')
      const updatedStores = response.data.stores
      setStores(updatedStores)

      const active = updatedStores.filter((store) => store.status === 'ACTIVE')
      const stillActive = active.some((store) => store.id === selectedStoreId)
      const nextStoreId = stillActive ? selectedStoreId : active[0]?.id || ''

      setSelectedStoreId(nextStoreId)

      if (nextStoreId) {
        const productsResponse = await apiRequest<ProductsResponse>(
          `/merchant/products/stores/${nextStoreId}`,
        )
        setProducts(productsResponse.data.products)
      } else {
        setProducts([])
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to refresh products.',
      )
    } finally {
      setRefreshing(false)
    }
  }

  function openCreateModal() {
    setEditingProduct(null)
    setForm(emptyForm)
    setSelectedImage(null)
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  function openEditModal(product: MerchantProduct) {
    setEditingProduct(product)
    setForm({
      categoryId: product.categoryId || '',
      name: product.name,
      description: product.description || '',
      sku: product.sku || '',
      price: String(product.price),
      stock: String(product.stock),
      barcode: product.barcode || '',
      image: product.image || '',
    })
    setSelectedImage(null)
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  const handleBarcodeLookup = async () => {
  const barcode = form.barcode.trim()

  if (!barcode) {
    toast.warning('Please enter or scan a barcode first.')
    return
  }

  try {
    setBarcodeLookupLoading(true)
    setError('')
    setSuccess('')

    const response = await apiRequest<BarcodeLookupResponse>(
      `/merchant/products/lookup/${encodeURIComponent(barcode)}`
    )

    const product = response.data.product

    const descriptionParts = [
      product.description,
      product.brand ? `Brand: ${product.brand}` : '',
      product.quantity ? `Quantity: ${product.quantity}` : '',
    ].filter(Boolean)

    setForm((current) => ({
      ...current,
      barcode: product.barcode,
      name: product.name,
      description: descriptionParts.join(' | '),
      image: product.image || current.image,
    }))

    toast.success(
      `Product found via ${product.source}. Please review the details.`
    )
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to find product using this barcode.'

    if (message.toLowerCase().includes('not found')) {
      toast.warning(message, 'Product Not Found')
    } else {
      toast.error(message, 'Barcode Lookup Failed')
    }

    setError('')
    setModalOpen(false)
  } finally {
    setBarcodeLookupLoading(false)
  }
}

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selectedStoreId) return

    setSubmitting(true)
    setError('')
    setSuccess('')


    try {
        let imageUrl = form.image.trim()

if (selectedImage) {
  const imageFormData = new FormData()
  imageFormData.append('image', selectedImage)

  const uploadResponse =
    await apiRequest<ProductImageUploadResponse>(
      `/merchant/products/stores/${selectedStoreId}/upload-image`,
      {
        method: 'POST',
        body: imageFormData,
      },
    )

  imageUrl = uploadResponse.data.imageUrl
}

const payload = {
  categoryId: form.categoryId || '',
  name: form.name.trim(),
  description: form.description.trim(),
  sku: form.sku.trim(),
  barcode: form.barcode.trim(),
  price: Number(form.price),
  image: imageUrl,
  ...(!editingProduct ? { stock: Number(form.stock) } : {}),
}
      if (editingProduct) {
        const response = await apiRequest<ProductResponse>(
          `/merchant/products/stores/${selectedStoreId}/${editingProduct.id}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload),
          },
        )

        setProducts((current) =>
          current.map((product) =>
            product.id === editingProduct.id
              ? response.data.product
              : product,
          ),
        )
        setSuccess(response.message || 'Product updated successfully.')
      } else {
        const response = await apiRequest<ProductResponse>(
          `/merchant/products/stores/${selectedStoreId}`,
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
        )

        setProducts((current) => [response.data.product, ...current])
        setSuccess(response.message || 'Product created successfully.')
      }

      setModalOpen(false)
      setForm(emptyForm)
      setSelectedImage(null)
      setEditingProduct(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save product.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  async function handleStockSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selectedStoreId || !stockProduct) return

    const quantity = Number(stockQuantity)

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError('Please enter a valid positive whole-number quantity.')
      return
    }

    setStockSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const response = await apiRequest<StockResponse>(
        `/merchant/products/stores/${selectedStoreId}/${stockProduct.id}/stock`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            type: stockType,
            quantity,
            reason: stockReason.trim(),
          }),
        },
      )

      setProducts((current) =>
        current.map((product) =>
          product.id === stockProduct.id
            ? response.data.product
            : product,
        ),
      )

      setSuccess(
        `Stock updated successfully. New stock: ${response.data.product.stock}`,
      )
      setStockProduct(null)
      setStockQuantity('1')
      setStockReason('')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to adjust stock.',
      )
    } finally {
      setStockSubmitting(false)
    }
  }

  async function handleStatusChange(product: MerchantProduct) {
    if (!selectedStoreId) return

    const activating = product.status === 'DRAFT' || product.status === 'INACTIVE'

    const confirmed = window.confirm(
      activating
        ? `Activate "${product.name}"? It will become available in your store.`
        : `Deactivate "${product.name}"? It will no longer be available to customers.`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      const endpoint = activating ? 'activate' : 'deactivate'

      const response = await apiRequest<ProductResponse>(
        `/merchant/products/stores/${selectedStoreId}/${product.id}/${endpoint}`,
        { method: 'PATCH' },
      )

      setProducts((current) =>
        current.map((item) =>
          item.id === product.id ? response.data.product : item,
        ),
      )

      setSuccess(response.message)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update product status.',
      )
    }
  }

  const totalActive = products.filter((p) => p.status === 'ACTIVE').length
  const totalDraft = products.filter((p) => p.status === 'DRAFT').length
  const totalOutOfStock = products.filter(
    (p) => p.status === 'OUT_OF_STOCK',
  ).length

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/merchant/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700"
            >
              <ArrowLeft size={16} />
              Back to Dashboard
            </Link>

            <h1 className="text-2xl font-bold text-gray-900">
              Product Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your products, prices, inventory, and availability.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void refreshPage()}
              disabled={refreshing || loadingStores}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              disabled={!selectedStoreId}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </div>

        {success && (
          <div className="mb-5 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Select Active Store
          </label>

          {loadingStores ? (
            <p className="text-sm text-gray-500">Loading stores...</p>
          ) : activeStores.length === 0 ? (
            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              You do not have an active store yet. Your store must be approved
              before you can manage products.
              <Link
                to="/merchant/stores"
                className="ml-1 font-semibold underline"
              >
                View My Stores
              </Link>
            </div>
          ) : (
            <select
              value={selectedStoreId}
              onChange={(e) => {
                setSelectedStoreId(e.target.value)
                setSuccess('')
              }}
              className="w-full max-w-xl rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            >
              {activeStores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {selectedStore && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <SummaryCard label="Total Products" value={products.length} />
              <SummaryCard label="Active" value={totalActive} />
              <SummaryCard label="Draft" value={totalDraft} />
              <SummaryCard label="Out of Stock" value={totalOutOfStock} />
            </div>

            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search product name or SKU..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </select>

<select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
  className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
>
  <option value="ALL">All Statuses</option>
  <option value="DRAFT">Draft</option>
  <option value="ACTIVE">Active</option>
  <option value="INACTIVE">Inactive</option>
  <option value="OUT_OF_STOCK">Out of Stock</option>
</select>

<select
  value={categoryFilter}
  onChange={(e) => setCategoryFilter(e.target.value)}
  className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
>
  <option value="ALL">All Categories</option>
  <option value="UNCATEGORIZED">Uncategorized</option>

  {categories.map((category) => (
    <option key={category.id} value={category.id}>
      {category.name}
    </option>
  ))}
</select>

            </div>

            {loadingProducts ? (
              <div className="flex min-h-64 items-center justify-center rounded-xl border border-gray-200 bg-white">
                <Loader2
                  className="animate-spin text-orange-600"
                  size={30}
                />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                <Package
                  size={38}
                  className="mx-auto mb-4 text-gray-300"
                />
                <h2 className="text-lg font-bold text-gray-900">
                  {products.length === 0
                    ? 'No products yet'
                    : 'No matching products'}
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  {products.length === 0
                    ? 'Add your first product to this store.'
                    : 'Try changing your search or status filter.'}
                </p>
                {products.length === 0 && (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700"
                  >
                    <Plus size={17} />
                    Add First Product
                  </button>
                )}
              </div>
            ) : (
              
<div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
  <div className="overflow-x-auto">
    <table className="w-full min-w-[950px] text-left text-sm">
      <thead className="bg-gray-50 text-xs uppercase text-gray-500">
        <tr>
          <th className="px-5 py-4">Product</th>
          <th className="px-5 py-4">Category</th>
          <th className="px-5 py-4">Price</th>
          <th className="px-5 py-4">Stock</th>
          <th className="px-5 py-4">Status</th>
          <th className="px-5 py-4 text-right">Actions</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-gray-100">
        {filteredProducts.map((product) => {
          const canActivate =
            product.status === 'DRAFT' ||
            product.status === 'INACTIVE'

          const canDeactivate = product.status === 'ACTIVE'

          return (
            <tr key={product.id} className="hover:bg-gray-50">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  {product.image ? (
                    <img
                      src={getAssetUrl(product.image)}
                      alt={product.name}
                      className="h-11 w-11 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100">
                      <ImageIcon size={20} className="text-gray-400" />
                    </div>
                  )}

                  <div>
                    <p className="font-semibold text-gray-900">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      SKU: {product.sku || 'Not set'}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-5 py-4 text-gray-600">
                {product.category?.name || 'Uncategorized'}
              </td>

              <td className="px-5 py-4 font-semibold text-gray-900">
                ₱{Number(product.price).toLocaleString('en-PH', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </td>

              <td className="px-5 py-4 font-medium text-gray-700">
                {product.stock}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[product.status]}`}
                >
                  {product.status.replace('_', ' ')}
                </span>
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    title="Edit Product"
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setStockProduct(product)
                      setStockType('STOCK_IN')
                      setStockQuantity('1')
                      setStockReason('')
                    }}
                    title="Manage Stock"
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                  >
                    <Boxes size={16} />
                  </button>

                  {(canActivate || canDeactivate) && (
                    <button
                      type="button"
                      onClick={() => void handleStatusChange(product)}
                      title={canActivate ? 'Activate Product' : 'Deactivate Product'}
                      className={`rounded-lg border p-2 ${
                        canActivate
                          ? 'border-green-200 text-green-700 hover:bg-green-50'
                          : 'border-red-200 text-red-700 hover:bg-red-50'
                      }`}
                    >
                      <Power size={16} />
                    </button>
                  )}

                  {product.status === 'OUT_OF_STOCK' && (
                    <span className="text-xs text-red-600">
                      Restock required
                    </span>
                  )}
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  </div>
</div>

            )}
          </>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {editingProduct
                    ? 'Update your product information.'
                    : 'New products are created as drafts.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <FormField label="Product Name">
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm((current) => ({ ...current, name: e.target.value }))
                  }
                  required
                  minLength={2}
                  maxLength={150}
                  placeholder="e.g. Fresh Red Tomatoes"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Product Category (Optional)">
              <select
                value={form.categoryId}
                onChange={(e) =>
                  setForm((current) => ({
                    ...current,
                    categoryId: e.target.value,
                  }))
                }
                className={inputClass}
                disabled={loadingCategories}
              >
                <option value="">Uncategorized</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <p className="mt-1 text-xs text-gray-500">
                {loadingCategories
                  ? 'Loading categories...'
                  : 'Select a category for this product.'}
              </p>
            </FormField>

              <FormField label="Description">
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      description: e.target.value,
                    }))
                  }
                  maxLength={2000}
                  rows={3}
                  placeholder="Describe your product..."
                  className={inputClass}
                />
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="SKU (Optional)">
                  <input
                    value={form.sku}
                    onChange={(e) =>
                      setForm((current) => ({ ...current, sku: e.target.value }))
                    }
                    maxLength={100}
                    placeholder="e.g. TOMATO-001"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Barcode">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.barcode}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        barcode: event.target.value,
                      }))
                    }
                    placeholder="Scan or enter barcode"
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={handleBarcodeLookup}
                    disabled={barcodeLookupLoading || !form.barcode.trim()}
                    className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {barcodeLookupLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    {barcodeLookupLoading ? 'Searching...' : 'Lookup'}
                  </button>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Use a USB barcode scanner or enter the barcode manually.
                </p>
              </FormField>

                <FormField label="Price (₱)">
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) =>
                      setForm((current) => ({ ...current, price: e.target.value }))
                    }
                    required
                    min="0.01"
                    max="999999999"
                    step="0.01"
                    placeholder="0.00"
                    className={inputClass}
                  />
                </FormField>
              </div>

              {!editingProduct && (
                <FormField label="Initial Stock">
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) =>
                      setForm((current) => ({ ...current, stock: e.target.value }))
                    }
                    required
                    min="0"
                    max="1000000"
                    step="1"
                    className={inputClass}
                  />
                </FormField>
              )}

              {editingProduct && (
                <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
                  Current stock: {editingProduct.stock}. Use Stock Management
                  to change inventory so each movement is recorded.
                </div>
              )}

              <FormField label="Product Image (Optional)">
                <div className="space-y-3">
                    <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) => {
                        const file = event.target.files?.[0]
                        if (!file) return

                        const allowedTypes = [
                        'image/jpeg',
                        'image/png',
                        'image/webp',
                        ]

                        if (!allowedTypes.includes(file.type)) {
                        setError('Only JPG, PNG, and WebP images are allowed.')
                        event.target.value = ''
                        return
                        }

                        if (file.size > 5 * 1024 * 1024) {
                        setError('Image size must not exceed 5 MB.')
                        event.target.value = ''
                        return
                        }

                        setError('')
                        setSelectedImage(file)
                    }}
                    />

                    {(imagePreview || form.image) && (
                    <div className="relative h-48 w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                        <img
                        src={imagePreview || getAssetUrl(form.image)}
                        alt="Product preview"
                        className="h-full w-full object-contain"
                        />
                    </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                        <ImageIcon size={17} />
                        {imagePreview || form.image ? 'Change Image' : 'Choose Image'}
                    </button>

                    {(imagePreview || form.image) && (
                        <button
                        type="button"
                        onClick={() => {
                            setSelectedImage(null)
                            setForm((current) => ({ ...current, image: '' }))
                            if (imageInputRef.current) {
                            imageInputRef.current.value = ''
                            }
                        }}
                        className="rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                        Remove Image
                        </button>
                    )}
                    </div>

                    <p className="text-xs text-gray-500">
                    JPG, PNG, or WebP. Maximum file size: 5 MB.
                    You can also use the barcode lookup to retrieve a product image.
                    </p>
                </div>
                </FormField>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2 size={17} className="animate-spin" />
                  )}
                  {submitting
                    ? 'Saving...'
                    : editingProduct
                      ? 'Save Changes'
                      : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {stockProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-md rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Stock Management
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {stockProduct.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStockProduct(null)}
                disabled={stockSubmitting}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close stock form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleStockSubmit} className="space-y-4 p-5">
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-sm text-gray-500">Current Stock</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {stockProduct.stock}
                </p>
              </div>

              <FormField label="Stock Action">
                <select
                  value={stockType}
                  onChange={(e) =>
                    setStockType(e.target.value as 'STOCK_IN' | 'STOCK_OUT')
                  }
                  className={inputClass}
                >
                  <option value="STOCK_IN">Stock In</option>
                  <option value="STOCK_OUT">Stock Out</option>
                </select>
              </FormField>

              <FormField label="Quantity">
                <input
                  type="number"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  required
                  min="1"
                  max="1000000"
                  step="1"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Reason (Optional)">
                <textarea
                  value={stockReason}
                  onChange={(e) => setStockReason(e.target.value)}
                  maxLength={500}
                  rows={2}
                  placeholder="e.g. New inventory delivery"
                  className={inputClass}
                />
              </FormField>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setStockProduct(null)}
                  disabled={stockSubmitting}
                  className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={stockSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
                >
                  {stockSubmitting && (
                    <Loader2 size={17} className="animate-spin" />
                  )}
                  {stockSubmitting ? 'Saving...' : 'Confirm Stock Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

function FormField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
    </div>
  )
}

const inputClass =
  'w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100'
