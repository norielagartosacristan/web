
import { Link, useLocation } from 'react-router-dom'
import { Construction, ArrowLeft, Clock, Home } from 'lucide-react'

function UnderConstruction() {
  const location = useLocation()

  const pageName = location.pathname
    .split('/')
    .filter(Boolean)
    .pop()
    ?.replace(/-/g, ' ')

  const formattedName = pageName
    ? pageName.replace(/\b\w/g, (letter) => letter.toUpperCase())
    : 'New Page'

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F8FC] px-5 py-16">
      <div className="w-full max-w-xl text-center">

        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-[#102A4C] shadow-xl shadow-blue-950/15">
          <Construction size={46} className="text-[#FF9F43]" />
        </div>

        <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-700">
          <Clock size={14} />
          Coming Soon
        </div>

        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#102A4C] sm:text-5xl">
          We're Building
          <span className="block text-[#2878E5]">
            Something Great!
          </span>
        </h1>

        <p className="mt-5 text-lg font-semibold text-slate-700">
          {formattedName}
        </p>

        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500 sm:text-base">
          This page is currently under construction.
          We're working hard to bring you a better BayanDrop
          experience. Please check back soon!
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2878E5] px-7 py-3.5 font-bold text-white transition hover:bg-blue-800"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-3.5 font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>

        <div className="mt-14 border-t border-slate-200 pt-7">
         <Link to="/" className="inline-flex items-center">
           <img
            src="/images/movo-logo.png"
            alt="MOVO Logo"
            className="h-12 w-auto object-contain"
            />
            </Link>
          <p className="mt-2 text-xs text-slate-400">
            Your Town. Your Favorites. Delivered.
          </p>
        </div>

      </div>
    </main>
  )
}

export default UnderConstruction
