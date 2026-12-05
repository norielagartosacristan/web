
import { Star, Clock, ShoppingBag } from 'lucide-react'

export interface Store {
  id: number
  name: string
  category: string
  rating: number
  deliveryTime: string
  minimumOrder: string
  image: string
  logo: string
  tag?: string
}

interface StoreCardProps {
  store: Store
}

function StoreCard({ store }: StoreCardProps) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60">
      <div className="relative h-44 overflow-hidden bg-slate-100">
        <img
          src={store.image}
          alt={`${store.name} storefront`}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {store.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-green-700 shadow-sm">
            {store.tag}
          </span>
        )}

        <div className="absolute -bottom-6 left-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border-4 border-white bg-white shadow-md">
          <img
            src={store.logo}
            alt={`${store.name} logo`}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="p-4 pt-9">
        <h3 className="font-bold text-slate-900">{store.name}</h3>
        <p className="mt-1 text-sm text-slate-500">{store.category}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
          <span className="flex items-center gap-1">
            <Star size={14} className="fill-amber-400 text-amber-400" />
            {store.rating.toFixed(1)}
          </span>

          <span className="flex items-center gap-1">
            <Clock size={14} />
            {store.deliveryTime}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-xs text-slate-500">
            Min. order <strong className="text-slate-800">{store.minimumOrder}</strong>
          </span>

          <button
            type="button"
            className="flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900"
            onClick={() => console.log(`Selected store: ${store.name}`)}
          >
            <ShoppingBag size={14} />
            View Store
          </button>
        </div>
      </div>
    </article>
  )
}

export default StoreCard
