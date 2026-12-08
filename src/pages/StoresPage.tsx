
import { useEffect, useState } from 'react'
import { ArrowLeft, Loader2, Store as StoreIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import StoreCard, { type Store } from '../components/ui/StoreCard'
import { apiRequest, getAssetUrl } from '../services/api'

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

function StoresPage() {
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

        setStores(
          response.data.stores.map((store) => ({
            id: store.id,
            name: store.name,
            slug: store.slug,
            description: store.description,
            logo: store.logo ? getAssetUrl(store.logo) : null,
            coverImage: store.coverImage
              ? getAssetUrl(store.coverImage)
              : null,
            address: store.address,
          })),
        )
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
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-10">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="mb-10">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-700">
              <StoreIcon size={26} />
            </div>

            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-green-600">
                BayanDrop Marketplace
              </p>
              <h1 className="text-3xl font-extrabold text-slate-900 md:text-4xl">
                Local Stores
              </h1>
            </div>
          </div>

          <p className="mt-4 text-slate-500">
            Discover local merchants and shops around Ragay, Camarines Sur.
          </p>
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
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <StoreIcon className="mx-auto text-slate-400" size={40} />
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              No stores available yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Check back soon for local stores in Ragay.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-slate-500">
              Showing {stores.length} active stores
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {stores.map((store) => (
                <StoreCard key={store.id} store={store} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}

export default StoresPage
