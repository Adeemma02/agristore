import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Pencil } from "lucide-react";

export default async function ViewProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: true,
      variants: true,
    },
  });

  if (!product) notFound();

  const stockTotal = product.variants.reduce((s, v) => s + v.stock, 0);

  return (
    <div className="max-w-3xl">
           <Link
        href="/admin/products"
        className="inline-block mt-4 text-sm text-gray-600 hover:text-red-600"
      >
        ← Back to products
      </Link>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Product details</h1>
        <Link
          href={`/admin/products/${product.id}/edit`}
          className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
        >
          <Pencil size={16} />
          Edit
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {product.images[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[0].url}
            alt={product.name}
            className="w-full max-h-72 object-cover bg-gray-100"
          />
        )}
        <div className="p-6 space-y-4">
          <div>
            <p className="text-xs text-red-600 font-medium">{product.category.name}</p>
            <h2 className="text-xl font-semibold text-gray-900">{product.name}</h2>
            {product.description && (
              <p className="text-sm text-gray-600 mt-2">{product.description}</p>
            )}
          </div>

          {product.discountPct != null && (
            <p className="text-sm">
              Discount: <span className="font-medium">{product.discountPct}%</span>
            </p>
          )}

          <p className="text-sm">
            Stock:{" "}
            <span className={stockTotal > 0 ? "text-green-700" : "text-red-600"}>
              {stockTotal > 0 ? `${stockTotal} total` : "Out of stock"}
            </span>
          </p>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Variants</h3>
            <ul className="space-y-1 text-sm text-gray-700">
              {product.variants.map((v) => (
                <li key={v.id} className="flex justify-between gap-4 border-b border-gray-100 py-2">
                  <span>{v.label}</span>
                  <span>
                    ₦{v.price.toLocaleString()} · {v.stock} in stock
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {product.images.map((img) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={img.id}
                  src={img.url}
                  alt=""
                  className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                />
              ))}
            </div>
          )}
        </div>
      </div>

   
    </div>
  );
}