
import { ArrowRight } from 'lucide-react'
import StoreCard, { type Store } from '../ui/StoreCard'

const stores: Store[] = [
  {
    id: 1,
    name: 'Bayan Food Hub',
    category: 'Filipino Food',
    rating: 4.8,
    deliveryTime: '20–35 min',
    minimumOrder: '₱99',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900',
    logo: 'https://images.unsplash.com/photo-1546549032-9571cd6b27df?w=200',
    tag: 'Popular',
  },
  {
    id: 2,
    name: 'Ragay Grocery Mart',
    category: 'Groceries & Essentials',
    rating: 4.7,
    deliveryTime: '25–40 min',
    minimumOrder: '₱150',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=900',
    logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200',
    tag: 'Everyday Needs',
  },
  {
    id: 3,
    name: 'Fresh Market',
    category: 'Fresh Fruits & Vegetables',
    rating: 4.9,
    deliveryTime: '20–30 min',
    minimumOrder: '₱100',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900',
    logo: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=200',
  },
  {
    id: 4,
    name: 'Ragay Water Station',
    category: 'Water Refilling',
    rating: 4.6,
    deliveryTime: '15–30 min',
    minimumOrder: '₱40',
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=900',
    logo: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=200',
  },
]

function FeaturedStores() {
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

          <button
            type="button"
            className="hidden items-center gap-2 font-semibold text-blue-700 hover:text-blue-900 sm:flex"
          >
            View All Stores
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturedStores
