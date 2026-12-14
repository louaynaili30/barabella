"use client";

import { useEffect, useState } from "react";
import { Heart, MessageSquare, Plus, Star, Trash2, Upload } from "lucide-react";
import { compressImageFile } from "@/lib/imageCompression";

interface GalleryReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface GalleryItem {
  id: string;
  title: string;
  category: "hands" | "feet";
  imageUrl: string;
  likesCount: number;
  reviews: GalleryReview[];
}

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"hands" | "feet">("hands");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/gallery");
    const data = await res.json();
    setItems(data.items || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const compressed = await compressImageFile(file, 1200, 0.82);
      const fd = new FormData();
      fd.append("file", compressed);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur upload");
      setImageUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'envoi.");
    } finally {
      setUploading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!imageUrl) {
      setError("Veuillez d'abord téléverser une photo.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, imageUrl }),
      });
      if (!res.ok) throw new Error("Erreur lors de l'ajout.");
      setTitle("");
      setImageUrl("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer cette photo de la galerie ?")) return;
    await fetch(`/api/admin/gallery?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    load();
  }

  async function handleDeleteReview(reviewId: string) {
    if (!confirm("Supprimer cet avis ?")) return;
    await fetch(
      `/api/admin/gallery/reviews?id=${encodeURIComponent(reviewId)}`,
      { method: "DELETE" }
    );
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-cocoa-900">
          Mes réalisations (Galerie)
        </h1>
        <p className="text-sm text-cocoa-700/80">
          Ajoutez vos photos mains &amp; pieds. Les images sont automatiquement
          compressées pour un affichage rapide sur mobile.
        </p>
      </div>

      {/* Formulaire ajout */}
      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-3xl border border-blush-200 bg-white p-6 shadow-soft"
      >
        <h2 className="font-serif text-lg font-bold text-cocoa-900">
          Ajouter une réalisation
        </h2>
        {error && (
          <div className="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa-800">
              Titre / Description courte *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Pose Amande Rose Poudré"
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa-800">
              Catégorie *
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as "hands" | "feet")
              }
              className="w-full rounded-xl border border-blush-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
            >
              <option value="hands">Mains</option>
              <option value="feet">Pieds</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blush-300 bg-blush-50 px-4 py-2.5 text-sm font-medium text-blush-600 hover:bg-blush-100">
            <Upload className="h-4 w-4" />
            {uploading ? "Compression & envoi..." : "Choisir une photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Aperçu"
              className="h-14 w-14 rounded-xl border border-blush-200 object-cover"
            />
          )}
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blush-500 to-gold-500 px-6 py-2.5 text-sm font-semibold text-white shadow-soft disabled:opacity-60"
        >
          <Plus className="h-4 w-4" />
          {saving ? "Ajout..." : "Publier dans la galerie"}
        </button>
      </form>

      {/* Liste */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-blush-200 bg-white shadow-soft"
          >
            <div className="relative aspect-square">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                title="Supprimer la réalisation"
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-500 shadow hover:bg-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-1 flex-col p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded-full bg-blush-100 px-2 py-0.5 text-[10px] font-semibold text-blush-600">
                  {item.category === "hands" ? "Mains" : "Pieds"}
                </span>
                <div className="flex items-center gap-3 text-xs text-cocoa-700">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5 fill-blush-400 text-blush-500" />
                    {item.likesCount ?? 0}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {item.reviews?.length ?? 0}
                  </span>
                </div>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-cocoa-900">
                {item.title}
              </p>

              {/* Avis des clientes avec suppression admin */}
              {item.reviews && item.reviews.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-blush-100 pt-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cocoa-700/75">
                    Avis ({item.reviews.length})
                  </p>
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {item.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="flex items-start justify-between gap-2 rounded-xl bg-nude-50 p-2 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-cocoa-900">
                              {rev.authorName}
                            </span>
                            <span className="inline-flex items-center text-gold-500">
                              {rev.rating}
                              <Star className="ml-0.5 h-3 w-3 fill-gold-500" />
                            </span>
                          </div>
                          <p className="mt-0.5 break-words text-cocoa-700">
                            {rev.comment}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev.id)}
                          title="Supprimer cet avis"
                          className="shrink-0 rounded-lg p-1 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
