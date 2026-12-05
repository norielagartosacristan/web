
import { ArrowRight, SlidersHorizontal } from 'lucide-react'
import ProductCard, { type Product } from '../ui/ProductCard'

const products: Product[] = [
  {
    id: 1,
    name: 'Classic Chicken Meal',
    storeName: 'Bayan Food Hub',
    category: 'Food & Meals',
    price: 129,
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=900',
    tag: 'Popular',
  },
  {
    id: 2,
    name: 'Fresh Vegetables Bundle',
    storeName: 'Fresh Market',
    category: 'Fresh Market',
    price: 99,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900',
    tag: 'Fresh',
  },
  {
    id: 3,
    name: 'Grocery Essentials Pack',
    storeName: 'Ragay Grocery Mart',
    category: 'Groceries',
    price: 249,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=900',
  },
  {
    id: 4,
    name: 'Fresh Drinking Water',
    storeName: 'Ragay Water Station',
    category: 'Water Refilling',
    price: 35,
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=900',
    tag: 'Everyday Essential',
  },
  {
    id: 5,
    name: 'Burger with Fries',
    storeName: 'Bayan Food Hub',
    category: 'Food & Meals',
    price: 149,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900',
  },
  {
    id: 6,
    name: 'Fresh Fruits Selection',
    storeName: 'Fresh Market',
    category: 'Fresh Market',
    price: 120,
    image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=900',
  },
  {
    id: 7,
    name: 'Bread and Pastries',
    storeName: 'Bayan Food Hub',
    category: 'Bakery',
    price: 85,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900',
  },
  {
    id: 8,
    name: 'Daily Grocery Pack',
    storeName: 'Ragay Grocery Mart',
    category: 'Groceries',
    price: 199,
    image: 'https://images.unsplash.com/photo-1604719312566-8912e9c8a213?w=900',
  },
]

function FeaturedProducts() {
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
            className="hidden items-center gap-2 font-semibold text-blue-700 hover:text-blue-900 sm:flex"
          >
            View All Products
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {products.length} sample products
          </p>

          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <SlidersHorizontal size={16} />
            Filter
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturedProducts
