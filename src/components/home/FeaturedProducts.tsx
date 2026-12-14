
import { useEffect, useState } from 'react'
import { ArrowRight, SlidersHorizontal, Loader2 } from 'lucide-react'
import ProductCard, { type Product } from '../ui/ProductCard'
import { apiRequest, getAssetUrl } from '../../services/api'
import { useAuth } from '../../context/auth/AuthContext'
interface ApiProduct {
  id: string
  storeId: string
  name: string
  price: number
  stock: number
  image: string | null
  description: string | null
  category: string
  categoryId: string | null
  storeName: string
}

interface ProductsResponse {
  success: boolean
  data: {
    products: ApiProduct[]
  }
}

interface CustomerAddress {
  id: string
  isDefault: boolean
}

interface AddressesResponse {
  success: boolean
  data: {
    addresses: CustomerAddress[]
  }
}

function FeaturedProducts() {
  const { user, loading: authLoading } = useAuth()

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  
useEffect(() => {
  if (authLoading) return

  let cancelled = false

  async function loadProducts() {
    try {
      setLoading(true)
      setError('')
      setProducts([])

      let endpoint = '/products'

      if (user) {
        if (user.role !== 'CUSTOMER') {
          setError('Product browsing is available for customers.')
          return
        }

        const addressResponse =
          await apiRequest<AddressesResponse>('/addresses')

        if (cancelled) return

        const addresses = addressResponse.data.addresses || []

        const selectedAddress =
          addresses.find((address) => address.isDefault) ||
          addresses[0]

        if (!selectedAddress) {
          setError(
            'Please add a delivery address to view available products.',
          )
          return
        }

        endpoint =
          `/products?addressId=${encodeURIComponent(selectedAddress.id)}`
      }

      const response =
        await apiRequest<ProductsResponse>(endpoint)

      if (cancelled) return

      const mappedProducts: Product[] =
        response.data.products.map((product) => ({
          id: product.id,
          name: product.name,
          storeName: product.storeName,
          category: product.category,
          price: Number(product.price),
          image: getAssetUrl(product.image),
        }))

      setProducts(mappedProducts)
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load products.',
        )
      }
    } finally {
      if (!cancelled) {
        setLoading(false)
      }
    }
  }

  void loadProducts()

  return () => {
    cancelled = true
  }
}, [user, authLoading])

  return (
    <section id="products" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-green-600">
              Handpicked for You
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
              Popular Products
            </h2>

            <p className="mt-3 text-slate-500">
              Discover products from your favorite local stores.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById('products')?.scrollIntoView({
                behavior: 'smooth',
              })
            }
            className="hidden items-center gap-2 font-semibold text-blue-700 hover:text-blue-900 sm:flex"
          >
            View All Products
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            {loading
              ? 'Loading products...'
              : `Showing ${products.length} products`}
          </p>

          <button
            type="button"
            disabled
            className="flex cursor-not-allowed items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-400"
            title="Product filters will be available soon"
          >
            <SlidersHorizontal size={16} />
            Filter
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="animate-spin text-blue-700" size={32} />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center">
            <p className="font-semibold text-red-700">{error}</p>
            <p className="mt-2 text-sm text-red-600">
              Please refresh the page to try again.
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-6 py-16 text-center">
            <h3 className="text-lg font-bold text-slate-900">
              No products available yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Check back soon for products from local stores in Ragay.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedProducts
