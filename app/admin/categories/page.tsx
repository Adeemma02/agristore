"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, X, Eye, ImagePlus, Image as ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useUploadThing } from "@/lib/uploadthing";

type Category = {
  id: string;
  name: string;
  imageUrl: string | null;
  _count: { products: number };
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewObjectUrl = useRef<string | null>(null);
  const router = useRouter();

  const { startUpload, isUploading } = useUploadThing("categoryImage", {
    onUploadError: (err) => {
      toast.error(`Image upload failed: ${err.message}`);
    },
  });

  const loadCategories = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/categories");
    const data = await res.json();
    setCategories(data);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCategories();
  }, []);

  const clearPreviewUrl = () => {
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current);
      previewObjectUrl.current = null;
    }
  };

  const openAddModal = () => {
    clearPreviewUrl();
    setEditingId(null);
    setName("");
    setImageUrl("");
    setImageFile(null);
    setShowModal(true);
  };

  const openEditModal = (category: Category) => {
    clearPreviewUrl();
    setEditingId(category.id);
    setName(category.name);
    setImageUrl(category.imageUrl || "");
    setImageFile(null);
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving || isUploading) return;
    clearPreviewUrl();
    setShowModal(false);
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowed.includes(file.type)) {
      toast.error("Only JPG, PNG, WebP or GIF allowed");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast.error("Image must be 4MB or less");
      return;
    }

    clearPreviewUrl();
    const objectUrl = URL.createObjectURL(file);
    previewObjectUrl.current = objectUrl;

    setImageFile(file);
    setImageUrl(objectUrl); // preview only
  };

  const removeImage = () => {
    clearPreviewUrl();
    setImageFile(null);
    setImageUrl("");
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }
    setSaving(true);

    try {
      let finalImageUrl = imageUrl;

      if (imageFile) {
        const uploaded = await startUpload([imageFile]);
        if (!uploaded || !uploaded[0]) {
          toast.error("Image upload failed");
          setSaving(false);
          return;
        }
        finalImageUrl = uploaded[0].ufsUrl ?? uploaded[0].url;
      }

      if (finalImageUrl.startsWith("blob:")) {
        toast.error("Please select an image");
        setSaving(false);
        return;
      }

      const url = editingId
        ? `/api/admin/categories/${editingId}`
        : "/api/admin/categories";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, imageUrl: finalImageUrl || null }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Something went wrong");
        return;
      }

      toast.success(editingId ? "Category updated" : "Category added");
      clearPreviewUrl();
      setShowModal(false);
      loadCategories();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;

    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const data = await res.json();

    if (!res.ok) {
      toast.error(data.error || "Failed to delete");
      return;
    }

    toast.success("Category deleted");
    loadCategories();
  };

  const isBusy = saving || isUploading;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading...</p>
        ) : categories.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">No categories yet. Add your first one.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-6 py-3 font-medium">Image</th>
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Products</th>
                <th className="px-6 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-6 py-4">
                    <div className="relative w-10 h-10 rounded-lg bg-gray-100 overflow-hidden">
                      {cat.imageUrl ? (
                        <Image
                          src={cat.imageUrl}
                          alt={cat.name}
                          fill
                          className="object-cover"
                          sizes="40px"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="text-gray-300" size={16} />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">{cat.name}</td>
                  <td className="px-6 py-4 text-gray-500">{cat._count.products}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => router.push(`/admin/categories/${cat.id}`)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => openEditModal(cat)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={closeModal} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingId ? "Edit Category" : "Add Category"}
              </h3>
              <button onClick={closeModal} disabled={isBusy} className="text-gray-400 hover:text-gray-700">
                <X size={20} />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileSelected}
            />

            <div className="mb-4">
              {imageUrl ? (
                <div className="relative aspect-video rounded-xl border border-gray-200 overflow-hidden bg-gray-50 group">
                  <Image
                    src={imageUrl}
                    alt="Category preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={openFilePicker}
                      className="px-3 py-1.5 rounded-lg bg-white text-sm font-medium text-gray-800"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={removeImage}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-sm font-medium text-white"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="w-full aspect-video rounded-xl border-2 border-dashed border-gray-300 hover:border-red-400 hover:bg-red-50/50 flex flex-col items-center justify-center gap-2 text-gray-500 hover:text-red-600 transition"
                >
                  <ImagePlus size={28} />
                  <span className="text-xs font-medium">Select image (optional)</span>
                </button>
              )}
            </div>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Grains"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 mb-4"
            />

            <button
              onClick={handleSave}
              disabled={isBusy}
              className="w-full bg-red-600 mt-4 hover:bg-red-700 disabled:bg-red-300 text-white font-medium py-2.5 rounded-lg"
            >
              {isUploading ? "Uploading..." : saving ? "Saving..." : editingId ? "Update" : "Add Category"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}