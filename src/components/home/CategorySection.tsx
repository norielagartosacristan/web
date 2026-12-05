
import {
  Utensils,
  ShoppingBasket,
  Pill,
  Droplet,
  Carrot,
  Package,
  ArrowRight,
} from 'lucide-react'

const categories = [
  {
    name: 'Food & Meals',
    description: 'Delicious meals near you',
    icon: Utensils,
    color: 'bg-orange-50 text-orange-600',
  },
  {
    name: 'Groceries',
    description: 'Everyday essentials',
    icon: ShoppingBasket,
    color: 'bg-green-50 text-green-600',
  },
  {
    name: 'Pharmacy',
    description: 'Health and wellness',
    icon: Pill,
    color: 'bg-rose-50 text-rose-600',
  },
  {
    name: 'Water Refilling',
    description: 'Fresh drinking water',
    icon: Droplet,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    name: 'Fresh Market',
    description: 'Fresh fruits and vegetables',
    icon: Carrot,
    color: 'bg-lime-50 text-lime-700',
  },
  {
    name: 'Other Services',
    description: 'More local services',
    icon: Package,
    color: 'bg-purple-50 text-purple-600',
  },
]

function CategorySection() {
  return (
    <section id="categories" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-5">

        {/* Section Heading */}
        <div className="mb-10 flex items-end justify-between">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-green-600">
              Explore BayanDrop
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
              Shop by Category
            </h2>

            <p className="mt-3 text-slate-500">
              Everything you need, all in one place.
            </p>
          </div>

          <button className="hidden items-center gap-2 font-semibold text-blue-700 hover:text-blue-900 sm:flex">
            Explore All
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">

          {categories.map((category) => {
            const Icon = category.icon

            return (
              <button
                key={category.name}
                type="button"
                onClick={() => {
                  console.log(`Selected category: ${category.name}`)
                }}
                className="group rounded-2xl border border-slate-100 bg-white p-5 text-left transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/60"
              >

                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color} transition duration-300 group-hover:scale-110`}>
                  <Icon size={27} strokeWidth={1.8} />
                </div>

                <h3 className="mt-5 text-sm font-bold text-slate-900">
                  {category.name}
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {category.description}
                </p>

                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-700 opacity-0 transition group-hover:opacity-100">
                  Explore
                  <ArrowRight size={13} />
                </div>

              </button>
            )
          })}

        </div>
      </div>
    </section>
  )
}

export default CategorySection
