
import { MapPin, ShoppingBag, Store as StoreIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export interface Store {
  id: string
  name: string
  slug: string
  description: string | null
  logo: string | null
  coverImage: string | null
  address: string | null
}

interface StoreCardProps {
  store: Store
}

function StoreCard({ store }: StoreCardProps) {
  const navigate = useNavigate()

  const coverImage = store.coverImage
  const logo = store.logo

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60">
      <div className="relative h-44 overflow-hidden bg-slate-100">
        {coverImage ? (
          <img
            src={coverImage}
            alt={`${store.name} cover`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200">
            <StoreIcon size={48} className="text-green-700" />
          </div>
        )}

        <div className="absolute -bottom-6 left-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border-4 border-white bg-white shadow-md">
          {logo ? (
            <img
              src={logo}
              alt={`${store.name} logo`}
              className="h-full w-full object-cover"
            />
          ) : (
            <StoreIcon size={26} className="text-green-700" />
          )}
        </div>
      </div>

      <div className="p-4 pt-9">
        <h3 className="font-bold text-slate-900">{store.name}</h3>

        {store.description && (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">
            {store.description}
          </p>
        )}

        {store.address && (
          <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">
            <MapPin size={15} className="mt-0.5 shrink-0" />
            <span>{store.address}</span>
          </div>
        )}

        <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => navigate(`/stores/${store.slug}`)}
            className="flex items-center gap-2 text-sm font-bold text-blue-700 hover:text-blue-900"
          >
            <ShoppingBag size={15} />
            View Store
          </button>
        </div>
      </div>
    </article>
  )
}

export default StoreCard
