"use client";

import { useEffect, useState } from "react";
import { Percent, Plus, Trash2, Upload } from "lucide-react";
import { compressImageFile } from "@/lib/imageCompression";

interface Promotion {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  active: boolean;
}

export default function AdminPromotionsPage() {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discountPercent, setDiscountPercent] = useState(15);
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/promotions");
    const data = await res.json();
    setPromos(data.promotions || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageFile(file, 1000, 0.82);
      const fd = new FormData();
      fd.append("file", compressed);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) setImageUrl(data.url);
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        imageUrl,
        discountPercent,
        startDate,
        endDate,
        active: true,
      }),
    });
    setTitle("");
    setDescription("");
    setImageUrl("");
    load();
  }

  async function togglePromo(p: Promotion) {
    await fetch("/api/admin/promotions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...p, active: !p.active }),
    });
    load();
  }

  async function deletePromo(id: string) {
    if (!confirm("Supprimer cette promotion ?")) return;
    await fetch(`/api/admin/promotions?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-cocoa-900">
          Gestion des Promotions
        </h1>
        <p className="text-sm text-cocoa-700/80">
          Les promotions expirées sont masquées automatiquement sur le site
          public.
        </p>
      </div>

      {/* Créer une promo */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-3xl border border-blush-200 bg-white p-6 shadow-soft"
      >
        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-cocoa-900">
          <Percent className="h-5 w-5 text-blush-500" />
          Nouvelle promotion
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-cocoa-800">
              Titre *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Offre Spéciale Printemps"
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-cocoa-800">
              Réduction (%)
            </label>
            <input
              type="number"
              min={0}
              max={95}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value))}
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2 text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-cocoa-800">
            Description *
          </label>
          <textarea
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Détails de l'offre..."
            className="w-full rounded-xl border border-blush-200 px-3.5 py-2 text-sm outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-cocoa-800">
              Date de début
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-cocoa-800">
              Date de fin
            </label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blush-300 bg-blush-50 px-4 py-2 text-sm font-medium text-blush-600">
            <Upload className="h-4 w-4" />
            {uploading ? "Envoi..." : "Image (optionnel)"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleImageUpload}
            />
          </label>
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Aperçu promo"
              className="h-12 w-16 rounded-lg object-cover"
            />
          )}
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blush-500 to-gold-500 px-6 py-2.5 text-sm font-semibold text-white shadow-soft"
        >
          <Plus className="h-4 w-4" />
          Créer la promotion
        </button>
      </form>

      {/* Liste des promos */}
      <div className="grid gap-4 md:grid-cols-2">
        {promos.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between rounded-2xl border border-blush-200 bg-white p-5 shadow-soft"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-lg font-bold text-cocoa-900">
                  {p.title}
                </h3>
                {p.discountPercent > 0 && (
                  <span className="rounded-full bg-blush-100 px-2.5 py-0.5 text-xs font-bold text-blush-600">
                    -{p.discountPercent}%
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs text-cocoa-700/85">
                {p.description}
              </p>
              <p className="mt-2 text-[11px] text-cocoa-700/65">
                Du {p.startDate} au {p.endDate}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-blush-100 pt-3">
              <button
                type="button"
                onClick={() => togglePromo(p)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  p.active
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {p.active ? "Active" : "Désactivée"}
              </button>
              <button
                type="button"
                onClick={() => deletePromo(p.id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
