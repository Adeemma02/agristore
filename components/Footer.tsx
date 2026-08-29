import Link from "next/link";
import { Mail, Phone, MapPin, Share2, AtSign, MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <span className="text-xl font-extrabold text-white">
              Ade<span className="text-red-500">Emma</span>
            </span>
            <p className="text-xs text-gray-400 mt-1 uppercase tracking-wide">
              AgristStore
            </p>
            <p className="text-sm text-gray-400 mt-4 leading-relaxed">
              Fresh farm produce delivered to your door — grains, oils,
              tubers, and more.
            </p>
          </div>

          {/* Shop links */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?deals=true" className="hover:text-white transition-colors">
                  Deals
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white transition-colors">
                  Track Order
                </Link>
              </li>
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-bold text-white mb-4">Get in Touch</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-red-500 shrink-0" />
                <span>+234 800 000 0000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="text-red-500 shrink-0" />
                <span>support@agristore.com</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={14} className="text-red-500 shrink-0 mt-0.5" />
                <span>Lagos, Nigeria</span>
              </li>
            </ul>

                        <div className="flex items-center gap-3 mt-5">
              <a href="#" aria-label="Facebook" className="text-gray-400 hover:text-white transition-colors">
                <Share2 size={18} />
              </a>
              <a href="#" aria-label="Instagram" className="text-gray-400 hover:text-white transition-colors">
                <AtSign size={18} />
              </a>
              <a href="#" aria-label="Twitter" className="text-gray-400 hover:text-white transition-colors">
                <MessageCircle size={18} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} AdeEmma AgristStore. All rights reserved.
        </div>
      </div>
    </footer>
  );
}