"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Check, Eye } from "lucide-react";
import { toast } from "sonner";

type Variant = { id: string; label: string; price: number; stock: number };
type ProductImage = { id: string; url: string };
type Product = {
  id: string;
  name: string;
  discountPct: number | null;
  images: ProductImage[];
  variants: Variant[];
};

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);

  const cheapestVariant = product.variants.length
    ? product.variants.reduce((min, v) => (v.price < min.price ? v : min))
    : null;

  const inStock = cheapestVariant ? cheapestVariant.stock > 0 : false;

  const discounted =
    cheapestVariant && product.discountPct
      ? cheapestVariant.price - (cheapestVariant.price * product.discountPct) / 100
      : null;

  const handleAddToCart = () => {
    if (!cheapestVariant || !inStock) return;

    // TODO: wire to real cart state/context once cart is built
    toast.success(`${product.name} added to cart`);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group rounded-xl border border-gray-200 overflow-hidden bg-white hover:shadow-lg transition-shadow flex flex-col">
      <Link href={`/products/${product.id}`} className="relative aspect-square bg-gray-50 block">
        {product.images[0] ? (
          <Image
            src={product.images[0].url}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
            No image
          </div>
        )}

        {product.discountPct ? (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
            -{product.discountPct}%
          </span>
        ) : null}

        {!inStock && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="text-xs font-bold text-gray-700 bg-white px-3 py-1 rounded-full border border-gray-300">
              Out of stock
            </span>
          </div>
        )}
      </Link>

      <div className="p-3 flex flex-col flex-1">
        <Link href={`/products/${product.id}`}>
          <p className="text-sm font-medium text-gray-900 truncate hover:text-red-600 transition-colors">
            {product.name}
          </p>
        </Link>

        {cheapestVariant && (
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-sm font-bold text-red-600">
              {formatNaira(discounted ?? cheapestVariant.price)}
            </span>
            {discounted !== null && (
              <span className="text-xs text-gray-400 line-through">
                {formatNaira(cheapestVariant.price)}
              </span>
            )}
          </div>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href={`/products/${product.id}`}
            className="flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Eye size={14} /> View
          </Link>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!inStock}
            className={`flex items-center justify-center gap-1.5 text-xs font-semibold py-2 rounded-lg transition-colors ${
              !inStock
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : added
                ? "bg-green-600 text-white"
                : "bg-red-600 hover:bg-red-700 text-white"
            }`}
          >
            {added ? (
              <>
                <Check size={14} /> Added
              </>
            ) : (
              <>
                <ShoppingCart size={14} /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}