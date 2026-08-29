"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";

type Variant = { id: string; label: string; price: number; stock: number };
type ProductImage = { id: string; url: string };
type Product = {
  id: string;
  name: string;
  discountPct: number | null;
  images: ProductImage[];
  variants: Variant[];
};

const HOMEPAGE_PRODUCTS_LIMIT = 12;

export default function ProductsSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/products?limit=${HOMEPAGE_PRODUCTS_LIMIT}`)
      .then((res) => res.json())
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
            Fresh Picks
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Quality farm produce, delivered to your door
          </p>
        </div>
        <Link
          href="/products"
          className="text-sm font-semibold text-red-600 hover:text-red-700 whitespace-nowrap"
        >
          View all
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="text-sm text-gray-500 py-10 text-center">
          No products available yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}