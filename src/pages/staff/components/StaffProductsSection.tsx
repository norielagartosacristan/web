import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  Search,
  RefreshCw,
  Package,
  Plus,
  AlertCircle,
  X,
  Image as ImageIcon,
  Loader2,
  Pencil,
} from 'lucide-react'
import { apiRequest, getAssetUrl } from '../../../services/api'
import { useToast } from '../../../components/ui/ToastProvider'

type ProductStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE' | 'OUT_OF_STOCK'
type StatusFilter = 'ALL' | ProductStatus

interface StaffProduct {
  id: string
  name: string
  description: string | null
  sku: string | null
  barcode: string | null
  price: number | string
  stock: number
  image: string | null
  status: ProductStatus
  category: { id: string; name: string } | null
  createdAt: string
  updatedAt: string
}

interface ProductsResponse {
  success: boolean
  data: { products: StaffProduct[]; total: number }
}

interface ProductResponse {
  success: boolean
  message: string
  data: { product: StaffProduct }
}

interface ProductCategory {
  id: string
  name: string
}

interface CategoriesResponse {
  success: boolean
  data: { categories: ProductCategory[]; total: number }
}

interface BarcodeLookupResponse {
  success: boolean
  data: {
    product: {
      barcode: string
      name: string
      description: string | null
      brand: string | null
      quantity: string | null
      image: string | null
      source: string
    }
  }
}

interface ProductImageUploadResponse {
  success: boolean
  message: string
  data: { imageUrl: string }
}

interface Props {
  storeId: string
  permissions: string[]
}

const emptyForm = {
  name: '',
  categoryId: '',
  description: '',
  price: '',
  stock: '0',
  sku: '',
  barcode: '',
  image: '',
}

const statusStyles: Record<ProductStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-600',
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  INACTIVE: 'bg-amber-50 text-amber-700',
  OUT_OF_STOCK: 'bg-red-50 text-red-700',
}

const inputClass =
  'w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100'

export default function StaffProductsSection({ storeId, permissions }: Props) {
  const [products, setProducts] = useState<StaffProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')

  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<StaffProduct | null>(null)
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [loadingCategories, setLoadingCategories] = useState(false)
  const [savingProduct, setSavingProduct] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const [barcodeLookupLoading, setBarcodeLookupLoading] = useState(false)
  const [modalError, setModalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [form, setForm] = useState(emptyForm)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const imageInputRef = useRef<HTMLInputElement>(null)

  const canCreate = permissions.includes('PRODUCTS_CREATE')
  const canUpdate = permissions.includes('PRODUCTS_UPDATE')
  const { toast } = useToast()

  async function loadProducts(isRefresh = false) {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)
    setError('')

    try {
      const response = await apiRequest<ProductsResponse>(
        `/staff/stores/${storeId}/products`,
      )
      setProducts(response.data.products)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load store products.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  async function loadCategories() {
    setLoadingCategories(true)
    try {
      const response = await apiRequest<CategoriesResponse>(
        `/staff/stores/${storeId}/product-categories`,
      )
      setCategories(response.data.categories)
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to load product categories.')
    } finally {
      setLoadingCategories(false)
    }
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingProduct(null)
    setSelectedImage(null)
    setImagePreview('')
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  async function openAddModal() {
    if (!canCreate) return
    resetForm()
    setModalError('')
    setSuccessMessage('')
    setShowModal(true)
    await loadCategories()
  }

  async function openEditModal(product: StaffProduct) {
    if (!canUpdate) return
    setEditingProduct(product)
    setForm({
      name: product.name,
      categoryId: product.category?.id || '',
      description: product.description || '',
      price: String(product.price),
      stock: String(product.stock),
      sku: product.sku || '',
      barcode: product.barcode || '',
      image: product.image || '',
    })
    setSelectedImage(null)
    setImagePreview('')
    if (imageInputRef.current) imageInputRef.current.value = ''
    setModalError('')
    setSuccessMessage('')
    setShowModal(true)
    await loadCategories()
  }

  function closeModal() {
    if (savingProduct) return
    setShowModal(false)
    setModalError('')
    resetForm()
  }

  async function handleBarcodeLookup() {
  const barcode = form.barcode.trim()

  if (!barcode) {
    toast.warning('Please enter or scan a barcode first.')
    return
  }

  try {
    setBarcodeLookupLoading(true)
    setModalError('')
    setSuccessMessage('')

    const response = await apiRequest<BarcodeLookupResponse>(
      `/staff/stores/${storeId}/products/lookup/${encodeURIComponent(barcode)}`,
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

    if (product.image) {
      setSelectedImage(null)
      setImagePreview('')
      if (imageInputRef.current) imageInputRef.current.value = ''
    }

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

    setModalError('')
    closeModal()
  } finally {
    setBarcodeLookupLoading(false)
  }
}

  function handleImageChange(file?: File) {
    if (!file) return
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setModalError('Only JPG, PNG, and WebP images are allowed.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setModalError('Image size must not exceed 5MB.')
      return
    }
    setModalError('')
    setSelectedImage(file)
  }

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview('')
      return
    }
    const previewUrl = URL.createObjectURL(selectedImage)
    setImagePreview(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [selectedImage])

  async function handleSaveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (editingProduct && !canUpdate) return
    if (!editingProduct && !canCreate) return

    const price = Number(form.price)
    const stock = Number(form.stock)
    if (!Number.isFinite(price) || price <= 0) {
      setModalError('Please enter a valid product price.')
      return
    }
    if (!editingProduct && (!Number.isInteger(stock) || stock < 0)) {
      setModalError('Please enter a valid whole-number initial stock.')
      return
    }

    setModalError('')
    setSavingProduct(true)

    try {
      let imageUrl = form.image.trim()
      if (selectedImage) {
        setImageUploading(true)
        const imageFormData = new FormData()
        imageFormData.append('image', selectedImage)
        const uploadResponse = await apiRequest<ProductImageUploadResponse>(
          `/staff/stores/${storeId}/upload-image`,
          { method: 'POST', body: imageFormData },
        )
        imageUrl = uploadResponse.data.imageUrl
      }

      const payload = {
        name: form.name.trim(),
        categoryId: form.categoryId || '',
        description: form.description.trim(),
        price,
        sku: form.sku.trim(),
        barcode: form.barcode.trim(),
        image: imageUrl,
        ...(!editingProduct ? { stock } : {}),
      }

      if (editingProduct) {
        const response = await apiRequest<ProductResponse>(
          `/staff/stores/${storeId}/products/${editingProduct.id}`,
          { method: 'PUT', body: JSON.stringify(payload) },
        )
        setProducts((current) => current.map((item) =>
          item.id === editingProduct.id ? response.data.product : item,
        ))
        setSuccessMessage(response.message || 'Product updated successfully.')
      } else {
        const response = await apiRequest<ProductResponse>(
          `/staff/stores/${storeId}/products`,
          { method: 'POST', body: JSON.stringify(payload) },
        )
        setProducts((current) => [response.data.product, ...current])
        setSuccessMessage(response.message || 'Product created successfully.')
      }

      setShowModal(false)
      resetForm()
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Unable to save product.')
    } finally {
      setSavingProduct(false)
      setImageUploading(false)
    }
  }

  useEffect(() => {
    void loadProducts()
    // Reload products when the selected store changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId])

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch = !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        (product.sku ?? '').toLowerCase().includes(keyword) ||
        (product.barcode ?? '').toLowerCase().includes(keyword) ||
        (product.category?.name ?? '').toLowerCase().includes(keyword)
      const matchesStatus = statusFilter === 'ALL' || product.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [products, search, statusFilter])

  const counts = useMemo(() => ({
    ALL: products.length,
    ACTIVE: products.filter((p) => p.status === 'ACTIVE').length,
    DRAFT: products.filter((p) => p.status === 'DRAFT').length,
    INACTIVE: products.filter((p) => p.status === 'INACTIVE').length,
    OUT_OF_STOCK: products.filter((p) => p.status === 'OUT_OF_STOCK').length,
  }), [products])

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <div className="text-center">
          <RefreshCw className="mx-auto h-7 w-7 animate-spin text-[#2878E5]" />
          <p className="mt-3 text-sm text-slate-500">Loading products...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#102A4C]">Product Management</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your store products and product information.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void loadProducts(true)} disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#102A4C] hover:bg-slate-50 disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
          </button>
          {canCreate && (
            <button type="button" onClick={() => void openAddModal()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Add Product
            </button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <p className="text-sm font-semibold text-red-700">Unable to load products</p>
            <p className="mt-1 text-sm text-red-600">{error}</p>
            <button type="button" onClick={() => void loadProducts()} className="mt-2 text-sm font-bold text-red-700 underline">Try again</button>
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
          <button key={key} type="button" onClick={() => setStatusFilter(key)}
            className={`rounded-2xl border p-4 text-left transition ${statusFilter === key ? 'border-[#2878E5] bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-200'}`}>
            <p className="text-xs font-semibold text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-extrabold text-[#102A4C]">{counts[key]}</p>
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#102A4C]">Store Products</h2>
            <p className="mt-1 text-xs text-slate-500">{filteredProducts.length} product(s) displayed</p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="text" value={search} onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..." className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-[#2878E5] focus:ring-2 focus:ring-blue-100" />
          </div>
        </div>

        {!error && filteredProducts.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Package className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 font-bold text-[#102A4C]">No products found</h3>
            <p className="mt-2 text-sm text-slate-500">Try another search or status filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Status</th>
                  {canUpdate && <th className="px-5 py-4 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                          {product.image ? (
                            <img src={getAssetUrl(product.image)} alt={product.name} className="h-full w-full object-cover" />
                          ) : <Package className="h-5 w-5 text-slate-400" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-[#102A4C]">{product.name}</p>
                          <p className="text-xs text-slate-400">{product.sku || 'No SKU'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">{product.category?.name || 'Uncategorized'}</td>
                    <td className="px-5 py-4 text-sm font-bold text-[#102A4C]">
                      ₱{Number(product.price).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-[#102A4C]">{product.stock}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-bold ${statusStyles[product.status]}`}>
                        {product.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                    {canUpdate && (
                      <td className="px-5 py-4 text-right">
                        <button type="button" onClick={() => void openEditModal(product)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#102A4C] hover:border-[#2878E5] hover:bg-blue-50">
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4" onClick={(event) => {
          if (event.target === event.currentTarget) closeModal()
        }}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#102A4C]">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <p className="mt-1 text-xs text-slate-500">Enter your store product information.</p>
              </div>
              <button type="button" onClick={closeModal} disabled={savingProduct} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-5 p-6">
              {modalError && (
                <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle className="h-5 w-5 shrink-0" /> {modalError}
                </div>
              )}
              {successMessage && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{successMessage}</div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A4C]">Product Image</label>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50">
                    {(imagePreview || form.image) ? (
                      <img src={imagePreview || getAssetUrl(form.image)} alt="Product preview" className="h-full w-full object-cover" />
                    ) : <ImageIcon className="h-8 w-8 text-slate-300" />}
                  </div>
                  <div className="space-y-2">
                    <input ref={imageInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => handleImageChange(event.target.files?.[0])} className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#2878E5]" />
                    <p className="text-xs text-slate-500">JPG, PNG, or WebP. Maximum file size: 5MB.</p>
                    {selectedImage && <button type="button" onClick={() => { setSelectedImage(null); if (imageInputRef.current) imageInputRef.current.value = '' }} className="text-xs font-semibold text-red-600">Remove selected image</button>}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A4C]">Barcode (Optional)</label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input maxLength={50} value={form.barcode} onChange={(e) => setForm((current) => ({ ...current, barcode: e.target.value }))} placeholder="Enter or scan barcode" className={inputClass} />
                  <button type="button" onClick={() => void handleBarcodeLookup()} disabled={barcodeLookupLoading || !form.barcode.trim()} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#2878E5] px-4 py-3 text-sm font-semibold text-[#2878E5] hover:bg-blue-50 disabled:opacity-50">
                    {barcodeLookupLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    {barcodeLookupLoading ? 'Searching...' : 'Lookup Barcode'}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A4C]">Product Name *</label>
                <input required minLength={2} maxLength={150} value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} placeholder="Enter product name" className={inputClass} />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A4C]">Category</label>
                <select value={form.categoryId} onChange={(e) => setForm((current) => ({ ...current, categoryId: e.target.value }))} disabled={loadingCategories} className={`${inputClass} bg-white`}>
                  <option value="">Uncategorized</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
                {loadingCategories && <p className="mt-1 text-xs text-slate-400">Loading categories...</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A4C]">Description</label>
                <textarea rows={3} maxLength={2000} value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} placeholder="Enter product description" className={`${inputClass} resize-y`} />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#102A4C]">Price (₱) *</label>
                  <input required type="number" min="0.01" max="999999999" step="0.01" value={form.price} onChange={(e) => setForm((current) => ({ ...current, price: e.target.value }))} placeholder="0.00" className={inputClass} />
                </div>
                {!editingProduct && (
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#102A4C]">Initial Stock *</label>
                    <input required type="number" min="0" max="1000000" step="1" value={form.stock} onChange={(e) => setForm((current) => ({ ...current, stock: e.target.value }))} className={inputClass} />
                  </div>
                )}
              </div>
              {editingProduct && <p className="text-xs text-slate-500">Current stock: {editingProduct.stock}. Use Inventory Management to adjust stock.</p>}

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#102A4C]">SKU (Optional)</label>
                <input maxLength={100} value={form.sku} onChange={(e) => setForm((current) => ({ ...current, sku: e.target.value }))} placeholder="Enter SKU" className={inputClass} />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={closeModal} disabled={savingProduct} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={savingProduct || loadingCategories || barcodeLookupLoading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {savingProduct && <RefreshCw className="h-4 w-4 animate-spin" />}
                  {savingProduct ? (imageUploading ? 'Uploading image...' : 'Saving...') : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
