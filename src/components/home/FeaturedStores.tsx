
import { useEffect, useState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import StoreCard, { type Store } from '../ui/StoreCard'
import { apiRequest, getAssetUrl } from '../../services/api'

interface ApiStore {
  id: string
  name: string
  slug: string
  description: string | null
  logo: string | null
  coverImage: string | null
  address: string | null
}

interface StoresResponse {
  success: boolean
  data: {
    stores: ApiStore[]
  }
}

function FeaturedStores() {
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadStores() {
      try {
        setLoading(true)
        setError('')

        const response = await apiRequest<StoresResponse>('/stores')

        if (cancelled) return

        const mappedStores: Store[] = response.data.stores.map((store) => ({
          id: store.id,
          name: store.name,
          slug: store.slug,
          description: store.description,
          logo: store.logo ? getAssetUrl(store.logo) : null,
          coverImage: store.coverImage
            ? getAssetUrl(store.coverImage)
            : null,
          address: store.address,
        }))

        setStores(mappedStores)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load stores.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadStores()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section id="stores" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-green-600">
              Local Favorites
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
              Featured Stores
            </h2>

            <p className="mt-3 text-slate-500">
              Discover local stores around Ragay.
            </p>
          </div>

          <Link
            to="/stores"
            className="hidden items-center gap-2 font-semibold text-blue-700 hover:text-blue-900 sm:flex"
          >
            View All Stores
            <ArrowRight size={18} />
          </Link>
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
        ) : stores.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 px-6 py-16 text-center">
            <h3 className="text-lg font-bold text-slate-900">
              No stores available yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Check back soon for local stores in Ragay.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stores.slice(0, 4).map((store) => (
              <StoreCard key={store.id} store={store} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedStores
