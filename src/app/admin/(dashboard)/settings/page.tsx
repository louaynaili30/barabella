"use client";

import { useEffect, useState } from "react";
import { Check, Upload, Save } from "lucide-react";
import { compressImageFile } from "@/lib/imageCompression";

interface SettingsData {
  salonName: string;
  tagline: string;
  logoUrl: string;
  phone: string;
  whatsappNumber: string;
  instagramUrl: string;
  address: string;
  openingHours: string;
  currency: string;
  slotDurationMin: number;
}

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SettingsData>({
    salonName: "BARABELLA",
    tagline: "BARABELLA, Votre beauté commence au bout des doigts",
    logoUrl: "/images/barabella-logo.jpg",
    phone: "",
    whatsappNumber: "",
    instagramUrl: "",
    address: "",
    openingHours: "",
    currency: "DT",
    slotDurationMin: 60,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data && data.salonName) setForm(data);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const compressed = await compressImageFile(file, 600, 0.85);
      const fd = new FormData();
      fd.append("file", compressed);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur upload");
      setForm((prev) => ({ ...prev, logoUrl: data.url }));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Erreur lors de l'upload du logo."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur de sauvegarde.");
      setForm(data);
      setSavedMsg("Paramètres enregistrés avec succès !");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Erreur serveur.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-cocoa-700">
        Chargement des paramètres...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="font-serif text-2xl font-bold text-cocoa-900">
          Paramètres du Salon
        </h1>
        <p className="text-sm text-cocoa-700/80">
          Personnalisez l&apos;identité, le logo et les coordonnées de BARABELLA.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-blush-200 bg-white p-6 shadow-soft"
      >
        {savedMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <Check className="h-4 w-4" />
            {savedMsg}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Logo */}
        <div>
          <label className="mb-2 block text-sm font-medium text-cocoa-800">
            Logo du studio
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <div className="h-20 w-20 overflow-hidden rounded-full border-2 border-gold-400 bg-blush-50 shadow-gold">
              <img
                src={form.logoUrl || "/images/barabella-logo.jpg"}
                alt="Logo BARABELLA"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blush-300 bg-blush-50 px-4 py-2.5 text-sm font-medium text-blush-600 transition hover:bg-blush-100">
              <Upload className="h-4 w-4" />
              {uploading ? "Envoi en cours..." : "Changer le logo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
              Nom du salon
            </label>
            <input
              type="text"
              required
              value={form.salonName}
              onChange={(e) => setForm({ ...form, salonName: e.target.value })}
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
              Devise (ex: DT, €)
            </label>
            <input
              type="text"
              required
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
            Slogan (Hero)
          </label>
          <input
            type="text"
            required
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
              Téléphone
            </label>
            <input
              type="text"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
              Numéro WhatsApp (avec indicatif, ex: 21620000000)
            </label>
            <input
              type="text"
              required
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
              Lien Instagram
            </label>
            <input
              type="text"
              value={form.instagramUrl}
              onChange={(e) =>
                setForm({ ...form, instagramUrl: e.target.value })
              }
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
              Durée d&apos;un RDV (minutes)
            </label>
            <input
              type="number"
              min={15}
              max={240}
              value={form.slotDurationMin}
              onChange={(e) =>
                setForm({
                  ...form,
                  slotDurationMin: Number(e.target.value) || 60,
                })
              }
              className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
            Adresse / Localisation
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
            Horaires d&apos;ouverture
          </label>
          <input
            type="text"
            value={form.openingHours}
            onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
            className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blush-500 to-gold-500 py-3 text-sm font-semibold text-white shadow-soft transition hover:opacity-95 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Enregistrement..." : "Enregistrer les paramètres"}
        </button>
      </form>
    </div>
  );
}
