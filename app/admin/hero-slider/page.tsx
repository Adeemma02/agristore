"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Image as ImageIcon,
  ImagePlus,
  ExternalLink,
} from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";

type HeroSlide = {
  id: string;
  imageUrl: string;
  title: string | null;
  subtitle: string | null;
  link: string | null;
  order: number;
  active: boolean;
  createdAt: string;
};

type FormState = {
  imageUrl: string; // existing UploadThing URL, or blob: preview for new file
  title: string;
  subtitle: string;
  link: string;
  order: string;
  active: boolean;
  file?: File | null;
};

const emptyForm: FormState = {
  imageUrl: "",
  title: "",
  subtitle: "",
  link: "",
  order: "0",
  active: true,
  file: null,
};

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 4 * 1024 * 1024; // matches UploadThing route config (4MB)

export default function HeroSliderPage() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewObjectUrl = useRef<string | null>(null);

  const { startUpload, isUploading } = useUploadThing("heroImage", {
    onUploadError: (err) => {
      toast.error(`Image upload failed: ${err.message}`);
    },
  });

  const loadSlides = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/hero-slider");
      if (!res.ok) throw new Error("Failed to load");
      setSlides(await res.json());
    } catch {
      toast.error("Failed to load slides");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlides();
  }, []);

  useEffect(() => {
    return () => {
      if (previewObjectUrl.current) {
        URL.revokeObjectURL(previewObjectUrl.current);
      }
    };
  }, []);

  const clearPreviewUrl = () => {
    if (previewObjectUrl.current) {
      URL.revokeObjectURL(previewObjectUrl.current);
      previewObjectUrl.current = null;
    }
  };

  const openAdd = () => {
    clearPreviewUrl();
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (slide: HeroSlide) => {
    clearPreviewUrl();
    setEditingId(slide.id);
    setForm({
      imageUrl: slide.imageUrl,
      title: slide.title || "",
      subtitle: slide.subtitle || "",
      link: slide.link || "",
      order: String(slide.order),
      active: slide.active,
      file: null,
    });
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

    if (!ALLOWED.includes(file.type)) {
      toast.error("Only JPG, PNG, WebP or GIF allowed");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("Image must be 4MB or less");
      return;
    }

    clearPreviewUrl();
    const objectUrl = URL.createObjectURL(file);
    previewObjectUrl.current = objectUrl;

    setForm((f) => ({
      ...f,
      file,
      imageUrl: objectUrl, // preview only; real URL set on save
    }));
  };

  const removeImage = () => {
    clearPreviewUrl();
    setForm((f) => ({ ...f, imageUrl: "", file: null }));
  };

  const handleSave = async () => {
    if (!form.imageUrl && !form.file) {
      toast.error("Please select an image");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = form.imageUrl;

      // New file selected → actually upload it to UploadThing
      if (form.file) {
        const uploaded = await startUpload([form.file]);
        if (!uploaded || !uploaded[0]) {
          toast.error("Image upload failed");
          setSaving(false);
          return;
        }
        imageUrl = uploaded[0].ufsUrl ?? uploaded[0].url;
      }

      // Safety net: never let a blob: preview reach the DB
      if (!imageUrl || imageUrl.startsWith("blob:")) {
        toast.error("Please select an image");
        setSaving(false);
        return;
      }

      const url = editingId
        ? `/api/admin/hero-slider/${editingId}`
        : "/api/admin/hero-slider";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl,
          title: form.title.trim() || null,
          subtitle: form.subtitle.trim() || null,
          link: form.link.trim() || null,
          order: Number(form.order) || 0,
          active: form.active,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Something went wrong");
        return;
      }

      toast.success(editingId ? "Slide updated" : "Slide added");
      clearPreviewUrl();
      setShowModal(false);
      loadSlides();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this slide? This cannot be undone.")) return;

    const res = await fetch(`/api/admin/hero-slider/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || "Failed to delete");
      return;
    }

    toast.success("Slide deleted");
    loadSlides();
  };

  const toggleActive = async (slide: HeroSlide) => {
    const res = await fetch(`/api/admin/hero-slider/${slide.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageUrl: slide.imageUrl,
        title: slide.title,
        subtitle: slide.subtitle,
        link: slide.link,
        order: slide.order,
        active: !slide.active,
      }),
    });

    if (!res.ok) {
      toast.error("Failed to update status");
      return;
    }

    toast.success(slide.active ? "Slide hidden" : "Slide visible");
    loadSlides();
  };

  const isBusy = saving || isUploading;

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hero Slider</h1>
          <p className="text-sm text-gray-500 mt-1">
            Control homepage banner slides. Lower order shows first.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium w-full sm:w-auto"
        >
          <Plus size={18} />
          Add Slide
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading...</p>
        ) : slides.length === 0 ? (
          <div className="p-10 text-center">
            <ImageIcon className="mx-auto text-gray-300 mb-3" size={40} />
            <p className="text-sm text-gray-500">
              No slides yet. Add your first homepage banner.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[720px]">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Preview</th>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Link</th>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
                            <tbody className="divide-y divide-gray-100">
                {slides.map((slide) => (
                  <tr key={slide.id} className="hover:bg-gray-50/80">
                    <td className="px-4 py-3">
                      <div className="relative w-20 h-12 rounded-lg bg-gray-100 overflow-hidden">
                        {slide.imageUrl ? (
                          <Image
                            src={slide.imageUrl}
                            alt={slide.title || "Slide"}
                            fill
                            className="object-cover"
                            sizes="80px"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ImageIcon className="text-gray-300" size={18} />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 truncate max-w-[180px]">
                        {slide.title || "—"}
                      </p>
                      {slide.subtitle && (
                        <p className="text-xs text-gray-500 truncate max-w-[180px]">
                          {slide.subtitle}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {slide.link ? (
                        <a
                          href={slide.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline max-w-[160px] truncate"
                        >
                          <ExternalLink size={12} />
                          <span className="truncate">{slide.link}</span>
                        </a>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{slide.order}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(slide)}
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          slide.active
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {slide.active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(slide)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(slide.id)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={closeModal}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {editingId ? "Edit Slide" : "Add Slide"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                disabled={isBusy}
                className="text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image <span className="text-red-500">*</span>
                </label>
                <p className="text-xs text-gray-500 mb-2">
                  JPG, PNG, WebP or GIF · max 4MB
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleFileSelected}
                />

                {form.imageUrl ? (
                  <div className="relative aspect-video rounded-xl border border-gray-200 overflow-hidden bg-gray-50 group">
                    <Image
                      src={form.imageUrl}
                      alt="Slide preview"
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
                    <ImagePlus size={32} />
                    <span className="text-sm font-medium">Select image</span>
                  </button>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title (optional)
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="e.g. Fresh farm produce"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subtitle (optional)
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, subtitle: e.target.value }))
                  }
                  placeholder="e.g. Delivered to your door"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Link (optional)
                </label>
                <input
                  type="text"
                  value={form.link}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, link: e.target.value }))
                  }
                  placeholder="/products or https://..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Where users go when they click this slide.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Order
                  </label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, order: e.target.value }))
                    }
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">0 = first</p>
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, active: e.target.checked }))
                      }
                      className="w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Active on homepage
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={closeModal}
                disabled={isBusy}
                className="flex-1 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isBusy}
                className="flex-1 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:bg-red-300"
              >
                {isUploading ? "Uploading..." : saving ? "Saving..." : editingId ? "Update" : "Add Slide"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}