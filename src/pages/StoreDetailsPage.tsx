
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Phone, Store as StoreIcon, Loader2 } from 'lucide-react'
import ProductCard, { type Product } from '../components/ui/ProductCard'
import { apiRequest, getAssetUrl } from '../services/api'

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
}

interface ApiStore {
  id: string
  name: string
  slug: string
  description: string | null
  logo: string | null
  coverImage: string | null
  address: string | null
  phone: string | null
}

interface StoreProductsResponse {
  success: boolean
  data: {
    store: ApiStore
    products: ApiProduct[]
  }
}

function StoreDetailsPage() {
  const { slug } = useParams<{ slug: string }>()

  const [store, setStore] = useState<ApiStore | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadStore() {
      try {
        setLoading(true)
        setError('')

        const response = await apiRequest<StoreProductsResponse>(
          `/products/store/${encodeURIComponent(slug ?? '')}`,
        )

        if (cancelled) return

        setStore(response.data.store)

        setProducts(
          response.data.products.map((product) => ({
            id: product.id,
            name: product.name,
            storeName: response.data.store.name,
            category: product.category,
            price: Number(product.price),
            image: getAssetUrl(product.image),
          })),
        )
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load store.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadStore()

    return () => {
      cancelled = true
    }
  }, [slug])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-blue-700" size={36} />
      </div>
    )
  }

  if (error || !store) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-20">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center">
          <StoreIcon className="mx-auto text-slate-400" size={42} />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Store not found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {error || 'This store may be unavailable.'}
          </p>
          <Link
            to="/stores"
            className="mt-6 inline-flex items-center gap-2 font-semibold text-blue-700"
          >
            <ArrowLeft size={16} />
            Back to Stores
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-8">
        <Link
          to="/stores"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Stores
        </Link>

        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
          <div className="relative h-48 bg-gradient-to-br from-green-100 to-emerald-200 sm:h-64">
            {store.coverImage && (
              <img
                src={getAssetUrl(store.coverImage)}
                alt={`${store.name} cover`}
                className="h-full w-full object-cover"
              />
            )}
          </div>

          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
            <div className="-mt-14 flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white shadow-md">
              {store.logo ? (
                <img
                  src={getAssetUrl(store.logo)}
                  alt={`${store.name} logo`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <StoreIcon size={38} className="text-green-700" />
              )}
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {store.name}
              </h1>

              {store.description && (
                <p className="mt-2 text-slate-500">
                  {store.description}
                </p>
              )}

              {store.address && (
                <p className="mt-3 flex items-start gap-2 text-sm text-slate-500">
                  <MapPin size={17} className="mt-0.5 shrink-0" />
                  {store.address}
                </p>
              )}

              {store.phone && (
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                  <Phone size={16} />
                  {store.phone}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="mb-8">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Store Products
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Browse products available from {store.name}.
            </p>
          </div>

          {products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <StoreIcon className="mx-auto text-slate-400" size={40} />
              <h3 className="mt-4 font-bold text-slate-900">
                No products available
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                This store has no available products at the moment.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default StoreDetailsPage
