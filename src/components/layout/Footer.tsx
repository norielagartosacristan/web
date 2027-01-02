
import { Link } from 'react-router-dom'
import {
  Mail,
  MapPin,
  ArrowRight,
  Phone,
} from 'lucide-react'

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[#102A4C] text-white">
      <div className="mx-auto max-w-7xl px-5 py-16">

        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* BRAND */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="text-3xl font-extrabold tracking-tight">
                <span className="text-white">MOVO</span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-blue-100/75">
              Your local marketplace for everyday essentials.
              Discover local stores and enjoy convenient delivery
              right at your doorstep.
            </p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="text-base font-bold">
              Quick Links
            </h3>

            <ul className="mt-6 space-y-4 text-sm text-blue-100/75">
              <li>
                <Link to="/" className="transition hover:text-[#FF9F43]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/stores" className="transition hover:text-[#FF9F43]">
                  Browse Stores
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition hover:text-[#FF9F43]">
                  Browse Products
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-[#FF9F43]">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* CUSTOMER SUPPORT */}
            <div>
              <h3 className="text-base font-bold">
                Customer Support
              </h3>

              <ul className="mt-6 space-y-4 text-sm text-blue-100/75">
                <li>
                  <Link to="/help" className="transition hover:text-[#FF9F43]">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="transition hover:text-[#FF9F43]">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition hover:text-[#FF9F43]">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="transition hover:text-[#FF9F43]">
                    Terms & Conditions
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="transition hover:text-[#FF9F43]">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          {/* PARTNERS */}
          <div>
            <h3 className="text-base font-bold">
              Partner With Us
            </h3>

            <ul className="mt-6 space-y-4 text-sm text-blue-100/75">
              <li>
                <Link to="/merchant/register" className="transition hover:text-[#FF9F43]">
                  Become a Merchant
                </Link>
              </li>
              <li>
                <Link to="/rider/register" className="transition hover:text-[#FF9F43]">
                  Become a Rider
                </Link>
              </li>
            </ul>

            <div className="mt-8 space-y-4 text-sm text-blue-100/75">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#FF9F43]" />
                <span>Serving local communities</span>
              </div>

              <div className="flex items-center gap-3">
                <Mail size={18} className="shrink-0 text-[#FF9F43]" />
                <span>info@movoph.com</span>
              </div>
            </div>
             {/* OFFICE CONTACT INFORMATION */}
              <div className="mt-8 space-y-4 text-sm text-blue-100/75">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-[#FF9F43]" />
                  <div>
                    <p className="font-semibold text-white">Office Address</p>
                    <p>Godofredo Reyes Sr., Ragay, Camarines Sur</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 shrink-0 text-[#FF9F43]" />
                  <div>
                    <p className="font-semibold text-white">Contact No.</p>
                    <a href="tel:[YOUR_NUMBER]" className="transition hover:text-[#FF9F43]">
                      +639215453206
                    </a>
                  </div>
                </div>
              </div>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="mt-14 border-t border-white/15 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">

            <p className="text-xs text-blue-100/60">
              {"\u00A9"} {currentYear} MOVO. All rights reserved.
            </p>

            <p className="flex items-center gap-2 text-xs text-blue-100/60">
              Made for local communities
              <ArrowRight size={14} className="text-[#FF9F43]" />
            </p>

          </div>
        </div>

      </div>
    </footer>
  )
}

export default Footer
