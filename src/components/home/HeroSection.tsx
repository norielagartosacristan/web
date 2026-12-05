
import { useState } from 'react'

function HeroSection() {
  const [search, setSearch] = useState('')

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!search.trim()) return

    alert(`Searching for: ${search}`)
  }

  return (
    <section className="relative overflow-hidden bg-[#F7F9FC]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">

        {/* LEFT CONTENT */}
        <div className="relative z-10">

          <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Serving Ragay, Camarines Sur
          </div>

          <h1 className="mt-7 text-5xl font-extrabold leading-[1.12] tracking-tight text-slate-900 md:text-6xl lg:text-7xl">
            Your Town.
            <br />
            Your Favorites.
            <br />
            <span className="text-blue-700">
              Delivered.
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-slate-500 md:text-lg">
            From delicious meals to everyday essentials,
            discover local businesses and enjoy convenient
            delivery right at your doorstep.
          </p>

          {/* SEARCH BAR */}
          <form
            onSubmit={handleSearch}
            className="mt-9 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/60 sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-3 px-4">
              <svg
                className="h-6 w-6 shrink-0 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" strokeWidth="2" />
                <path d="m16 16 4 4" strokeWidth="2" strokeLinecap="round" />
              </svg>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="What are you looking for?"
                className="w-full bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-blue-700 px-8 py-4 font-bold text-white transition duration-200 hover:bg-blue-800 hover:shadow-lg"
            >
              Find Stores
            </button>
          </form>

          {/* BENEFITS */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-slate-600">
            <span className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              Local Businesses
            </span>

            <span className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              Convenient Delivery
            </span>

            <span className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              Cash on Delivery
            </span>
          </div>

        </div>

        {/* RIGHT IMAGE */}
        <div className="relative mx-auto w-full max-w-xl">

          {/* Decorative background */}
          <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-green-200/60 blur-3xl" />

          <div className="absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-blue-200/60 blur-3xl" />

          {/* Main image */}
          <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-slate-300/50">

            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85"
              alt="Delicious local food ready to enjoy"
              className="h-[400px] w-full object-cover md:h-[520px]"
            />

            {/* Image overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

            {/* Image text */}
            <div className="absolute bottom-0 left-0 p-7 text-white md:p-10">
              <span className="rounded-full bg-white/20 px-4 py-2 text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                Made for your community
              </span>

              <h2 className="mt-5 text-3xl font-extrabold md:text-4xl">
                Love Local.
                <br />
                Shop BayanDrop.
              </h2>

              <p className="mt-3 max-w-sm text-sm leading-6 text-white/80">
                Discover the best of your neighborhood,
                all in one convenient place.
              </p>
            </div>
          </div>

          {/* Floating delivery card */}
          <div className="absolute -bottom-7 -left-3 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl md:-left-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <svg
                className="h-7 w-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M3 7h11v10H3zM14 11h4l3 3v3h-7z"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <circle cx="7.5" cy="19" r="1.5" strokeWidth="1.8" />
                <circle cx="17.5" cy="19" r="1.5" strokeWidth="1.8" />
              </svg>
            </div>

            <div>
              <p className="text-sm font-extrabold text-slate-900">
                Delivered Locally
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Supporting Ragay businesses
              </p>
            </div>
          </div>

          {/* Floating location badge */}
          <div className="absolute -right-2 top-7 rounded-xl border border-white/70 bg-white/95 px-4 py-3 shadow-lg backdrop-blur md:-right-5">
            <p className="text-xs text-slate-500">
              Your local marketplace
            </p>
            <p className="mt-1 text-sm font-bold text-blue-700">
              📍 Ragay, Camarines Sur
            </p>
          </div>

        </div>
      </div>
    </section>
  )
}

export default HeroSection
