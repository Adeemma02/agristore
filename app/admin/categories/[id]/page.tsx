"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Package, Eye, Pencil } from "lucide-react";

type Variant = { id: string; label: string; price: number; stock: number };
type ProductImage = { id: string; url: string };
type Product = {
  id: string;
  name: string;
  description: string | null;
  images: ProductImage[];
  variants: Variant[];
};
type CategoryDetail = {
  id: string;
  name: string;
  products: Product[];
};

export default function CategoryDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const [category, setCategory] = useState<CategoryDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/categories/${id}`);
        if (!res.ok) {
          setCategory(null);
          return;
        }
        const data = await res.json();
        setCategory(data);
      } catch {
        setCategory(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  if (loading) {
    return <p className="text-sm text-gray-500">Loading...</p>;
  }

  if (!category || !category.name) {
    return (
      <div>
        <button
          type="button"
          onClick={() => router.push("/admin/categories")}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 mb-4"
        >
          <ArrowLeft size={16} />
          Back to Categories
        </button>
        <p className="text-sm text-gray-500">Category not found.</p>
      </div>
    );
  }

  const products = category.products ?? [];

  return (
    <div>
      <button
        type="button"
        onClick={() => router.push("/admin/categories")}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 mb-4"
      >
        <ArrowLeft size={16} />
        Back to Categories
      </button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{category.name}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {products.length} product{products.length !== 1 ? "s" : ""}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-10 text-center">
          <Package className="mx-auto text-gray-300 mb-3" size={40} />
          <p className="text-sm text-gray-500">No products in this category yet.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Always show as table; horizontal scroll on small screens */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Image</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Variants</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {products.map((product) => {
                  const stockTotal = product.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0
                  );
                  const prices = product.variants
                    .map((v) => v.price)
                    .sort((a, b) => a - b);

                  return (
                    <tr key={product.id} className="hover:bg-gray-50/80">
                      <td className="px-4 py-3">
                        <div className="relative w-12 h-12 rounded-lg bg-gray-100 overflow-hidden">
                          {product.images[0]?.url ? (
                            <Image
                              src={product.images[0].url}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="48px"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="text-gray-300" size={20} />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900 max-w-[200px] truncate">
                        {product.name}
                      </td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {prices.length === 0
                          ? "—"
                          : prices.length === 1
                            ? `₦${prices[0].toLocaleString()}`
                            : `₦${prices[0].toLocaleString()} – ₦${prices[
                                prices.length - 1
                              ].toLocaleString()}`}
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {product.variants.length}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex text-xs font-medium px-2 py-1 rounded-full ${
                            stockTotal > 0
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {stockTotal > 0
                            ? `${stockTotal} in stock`
                            : "Out of stock"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="View product"
                          >
                            <Eye size={16} />
                          </Link>
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                            title="Edit product"
                          >
                            <Pencil size={16} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}