"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, ShoppingCart, User, Menu, X, ChevronDown } from "lucide-react";

type Category = { id: string; name: string };

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const cartCount = 0; // wire up to real cart state later

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories)
      .catch(() => {});
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow relative ${
        scrolled ? "shadow-md" : "shadow-none"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          className={`flex items-center justify-between transition-all ${
            scrolled ? "h-16" : "h-20"
          }`}
        >
          {/* Logo */}
          <Link href="/" className="flex flex-col leading-tight">
            <span className="text-xl font-extrabold text-gray-900">
              Ade<span className="text-red-600">Emma</span>
            </span>
            <span className="text-[10px] font-semibold tracking-wide text-gray-500 uppercase">
              AgristStore
            </span>
          </Link>

          {/* Primary nav — desktop */}
                    <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors"
            >
              Home
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                className="flex items-center gap-1 text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors"
              >
                Categories
                <ChevronDown size={16} />
              </button>

              {categoriesOpen && (
                <div className="absolute top-full left-0 pt-2 w-52">
                  <div className="bg-white rounded-xl shadow-lg border border-gray-100 py-2">
                    {categories.length === 0 ? (
                      <p className="px-4 py-2 text-sm text-gray-400">
                        No categories yet
                      </p>
                    ) : (
                      categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/products?category=${cat.id}`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600"
                        >
                          {cat.name}
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors"
            >
              About
            </Link>

            <Link
              href="/orders"
              className="text-sm font-semibold text-gray-700 hover:text-red-600 transition-colors"
            >
              Orders
            </Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            <Link
              href="/cart"
              className="relative p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              aria-label="Cart"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <Link
              href="/login"
              className="hidden sm:flex p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              aria-label="Account"
            >
              <User size={20} />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Expandable search bar */}
        {searchOpen && (
          <div className="pb-4">
            <input
              type="text"
              autoFocus
              placeholder="Search for rice, palm oil, yam..."
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
            />
          </div>
        )}
      </div>

            {mobileOpen && (
        <div className="md:hidden absolute border-t border-gray-100 px-4 py-4 space-y-1 bg-white">
          <Link
            href="/"
            className="block px-2 py-2.5 text-sm font-semibold text-gray-700 hover:text-red-600"
          >
            Home
          </Link>
          <div className="px-2 py-2.5 text-sm font-semibold text-gray-700">
            Categories
          </div>
          <div className="pl-4 space-y-1">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className="block px-2 py-2 text-sm text-gray-600 hover:text-red-600"
              >
                {cat.name}
              </Link>
            ))}
          </div>
          <Link
            href="/about"
            className="block px-2 py-2.5 text-sm font-semibold text-gray-700 hover:text-red-600"
          >
            About
          </Link>
          <Link
            href="/orders"
            className="block px-2 py-2.5 text-sm font-semibold text-gray-700 hover:text-red-600"
          >
            Orders
          </Link>
          <Link
            href="/login"
            className="block px-2 py-2.5 text-sm font-semibold text-gray-700 hover:text-red-600"
          >
            Account
          </Link>
        </div>
      )}
    </header>
  );
}