"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Plus, Trash2, ImagePlus, X } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";

type Category = { id: string; name: string };
type VariantInput = { label: string; price: string; stock: string };

type ProductFormProps = {
  productId?: string;
};

type ImageItem = {
  id: string;
  url: string; // existing UploadThing URL, or blob: preview for new files
  file?: File;
  isExisting?: boolean;
};

export default function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [discountPct, setDiscountPct] = useState("");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [variants, setVariants] = useState<VariantInput[]>([
    { label: "", price: "", stock: "" },
  ]);
  const [loading, setLoading] = useState(!!productId);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { startUpload, isUploading } = useUploadThing("productImage", {
    onUploadError: (err) => {
      toast.error(`Image upload failed: ${err.message}`);
    },
  });

  useEffect(() => {
    const load = async () => {
      try {
        const catRes = await fetch("/api/admin/categories");
        const cats = await catRes.json();
        setCategories(cats);

        if (productId) {
          const prodRes = await fetch(`/api/admin/products/${productId}`);
          if (!prodRes.ok) throw new Error("Product not found");
          const product = await prodRes.json();
          setName(product.name);
          setDescription(product.description || "");
          setCategoryId(product.categoryId);
          setDiscountPct(product.discountPct?.toString() || "");
          setImages(
            (product.images || []).map((i: { url: string }, idx: number) => ({
              id: `existing-${idx}`,
              url: i.url,
              isExisting: true,
            }))
          );
          setVariants(
            product.variants?.length
              ? product.variants.map(
                  (v: { label: string; price: number; stock: number }) => ({
                    label: v.label,
                    price: String(v.price),
                    stock: String(v.stock),
                  })
                )
              : [{ label: "", price: "", stock: "" }]
          );
        }
      } catch {
        toast.error("Failed to load form data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [productId]);

  useEffect(() => {
    return () => {
      images.forEach((img) => {
        if (img.file && img.url.startsWith("blob:")) {
          URL.revokeObjectURL(img.url);
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openFilePicker = () => fileInputRef.current?.click();

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const maxSize = 4 * 1024 * 1024; // matches UploadThing route config (4MB)

    const next: ImageItem[] = [];
    for (const file of files) {
      if (!allowed.includes(file.type)) {
        toast.error(`${file.name}: only JPG, PNG, WebP or GIF allowed`);
        continue;
      }
      if (file.size > maxSize) {
        toast.error(`${file.name}: max 4MB`);
        continue;
      }
      next.push({
        id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        url: URL.createObjectURL(file),
        file,
      });
    }

    setImages((prev) => [...prev, ...next]);
    setErrors((prev) => {
      const { images: _, ...rest } = prev;
      return rest;
    });
    e.target.value = "";
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.file && target.url.startsWith("blob:")) {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((i) => i.id !== id);
    });
  };

  const addVariant = () =>
    setVariants([...variants, { label: "", price: "", stock: "" }]);

  const updateVariant = (index: number, field: keyof VariantInput, value: string) => {
    const next = [...variants];
    next[index] = { ...next[index], [field]: value };
    setVariants(next);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const validate = () => {
    const next: Record<string, string> = {};

    if (!name.trim()) next.name = "Product name is required";
    if (!categoryId) next.categoryId = "Please select a category";

    if (discountPct !== "") {
      const d = Number(discountPct);
      if (Number.isNaN(d) || d < 0 || d > 100) {
        next.discountPct = "Discount must be between 0 and 100";
      }
    }

    const cleanVariants = variants.filter((v) => v.label.trim() || v.price || v.stock);
    if (cleanVariants.length === 0) {
      next.variants = "Add at least one variant with label and price";
    } else {
      cleanVariants.forEach((v, i) => {
        if (!v.label.trim()) next[`variant-label-${i}`] = "Label required";
        if (!v.price || Number(v.price) <= 0) next[`variant-price-${i}`] = "Valid price required";
        if (v.stock !== "" && (Number.isNaN(Number(v.stock)) || Number(v.stock) < 0)) {
          next[`variant-stock-${i}`] = "Stock cannot be negative";
        }
      });
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    setSaving(true);

    try {
      // Upload any new files (blob previews) to UploadThing first
      const newImages = images.filter((img) => img.file);
      const existingUrls = images.filter((img) => !img.file).map((img) => img.url);

      let uploadedUrls: string[] = [];
      if (newImages.length > 0) {
        const uploaded = await startUpload(newImages.map((img) => img.file!));
        if (!uploaded) {
          toast.error("Image upload failed");
          setSaving(false);
          return;
        }
        uploadedUrls = uploaded.map((u) => u.ufsUrl ?? u.url);
      }

      const imageUrls = [...existingUrls, ...uploadedUrls];

      const cleanVariants = variants
        .filter((v) => v.label.trim() && v.price)
        .map((v) => ({
          label: v.label.trim(),
          price: Number(v.price),
          stock: Number(v.stock) || 0,
        }));

      const url = productId ? `/api/admin/products/${productId}` : "/api/admin/products";
      const method = productId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          categoryId,
          discountPct: discountPct ? Number(discountPct) : null,
          images: imageUrls,
          variants: cleanVariants,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Something went wrong");
        return;
      }

      toast.success(productId ? "Product updated" : "Product added");
      router.push("/admin/products");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-gray-500">Loading...</p>;
  }

  const isBusy = saving || isUploading;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6" noValidate>
      {/* Basic info — unchanged */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Basic Information</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Product Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((p) => ({ ...p, name: "" }));
            }}
            placeholder="e.g. Rice"
            className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 ${
              errors.name ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Short description of the product"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setErrors((p) => ({ ...p, categoryId: "" }));
              }}
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 ${
                errors.categoryId ? "border-red-500" : "border-gray-300"
              }`}
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-xs text-red-600 mt-1">{errors.categoryId}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Discount % (optional)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={discountPct}
              onChange={(e) => {
                setDiscountPct(e.target.value);
                setErrors((p) => ({ ...p, discountPct: "" }));
              }}
              placeholder="e.g. 12"
              className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 ${
                errors.discountPct ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.discountPct && (
              <p className="text-xs text-red-600 mt-1">{errors.discountPct}</p>
            )}
          </div>
        </div>
      </div>

      {/* Images */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Product Images</h2>
        <p className="text-xs text-gray-500">JPG, PNG, WebP or GIF · max 4MB each</p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={handleFilesSelected}
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative aspect-square rounded-xl border border-gray-200 overflow-hidden bg-gray-50 group"
            >
              <Image
                src={img.url}
                alt="Product"
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, 200px"
                unoptimized
              />
              <button
                type="button"
                onClick={() => removeImage(img.id)}
                className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition"
                aria-label="Remove image"
              >
                <X size={14} />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={openFilePicker}
            className="aspect-square rounded-xl border-2 border-dashed border-gray-300 hover:border-red-400 hover:bg-red-50/50 flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-red-600 transition"
          >
            <ImagePlus size={28} />
            <span className="text-xs font-medium">Add image</span>
          </button>
        </div>
      </div>

      {/* Variants — unchanged */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold text-gray-900">Variants (size/weight)</h2>
          <button
            type="button"
            onClick={addVariant}
            className="text-sm text-red-600 font-medium flex items-center gap-1 shrink-0"
          >
            <Plus size={16} /> Add
          </button>
        </div>
        <p className="text-xs text-gray-500">
          e.g. &quot;5kg bag&quot; – ₦8,000 – stock 20
        </p>
        {errors.variants && <p className="text-xs text-red-600">{errors.variants}</p>}

        <div className="space-y-3">
          {variants.map((v, i) => (
            <div
              key={i}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start border border-gray-100 sm:border-0 rounded-lg p-3 sm:p-0 bg-gray-50 sm:bg-transparent"
            >
              <div className="sm:col-span-5">
                <input
                  type="text"
                  value={v.label}
                  onChange={(e) => updateVariant(i, "label", e.target.value)}
                  placeholder="Label (e.g. 5kg bag)"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 ${
                    errors[`variant-label-${i}`] ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors[`variant-label-${i}`] && (
                  <p className="text-xs text-red-600 mt-0.5">{errors[`variant-label-${i}`]}</p>
                )}
              </div>
              <div className="sm:col-span-3">
                <input
                  type="number"
                  min={0}
                  value={v.price}
                  onChange={(e) => updateVariant(i, "price", e.target.value)}
                  placeholder="Price ₦"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 ${
                    errors[`variant-price-${i}`] ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors[`variant-price-${i}`] && (
                  <p className="text-xs text-red-600 mt-0.5">{errors[`variant-price-${i}`]}</p>
                )}
              </div>
              <div className="sm:col-span-3">
                <input
                  type="number"
                  min={0}
                  value={v.stock}
                  onChange={(e) => updateVariant(i, "stock", e.target.value)}
                  placeholder="Stock"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 ${
                    errors[`variant-stock-${i}`] ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors[`variant-stock-${i}`] && (
                  <p className="text-xs text-red-600 mt-0.5">{errors[`variant-stock-${i}`]}</p>
                )}
              </div>
              {variants.length > 1 && (
                <div className="sm:col-span-1 flex sm:justify-center">
                  <button
                    type="button"
                    onClick={() => removeVariant(i)}
                    className="p-2 text-gray-400 hover:text-red-600"
                    aria-label="Remove variant"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-3 sticky bottom-0 sm:static bg-gray-50/95 sm:bg-transparent py-3 sm:py-0 -mx-4 px-4 sm:mx-0 sm:px-0 border-t sm:border-0 border-gray-200">
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="flex-1 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isBusy}
          className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-medium py-2.5 rounded-lg"
        >
          {isUploading ? "Uploading images..." : saving ? "Saving..." : productId ? "Update Product" : "Add Product"}
        </button>
      </div>
    </form>
  );
}