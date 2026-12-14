"use client";

import { useEffect, useState } from "react";
import { Palette, Plus, Save, Trash2 } from "lucide-react";

interface Service {
  id: string;
  slug: string;
  nameFr: string;
  descriptionFr: string;
  price: number;
  active: boolean;
}

interface NailShape {
  id: string;
  slug: string;
  nameFr: string;
  active: boolean;
}

interface NailColor {
  id: string;
  nameFr: string;
  hexCode: string;
  active: boolean;
}

export default function AdminCatalogPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [shapes, setShapes] = useState<NailShape[]>([]);
  const [colors, setColors] = useState<NailColor[]>([]);
  const [currency, setCurrency] = useState("DT");
  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#E698A6");
  const [newShapeName, setNewShapeName] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  async function load() {
    const res = await fetch("/api/admin/catalog");
    const data = await res.json();
    setServices(data.services || []);
    setShapes(data.shapes || []);
    setColors(data.colors || []);
    if (data.currency) setCurrency(data.currency);
  }

  useEffect(() => {
    load();
  }, []);

  async function postAction(payload: Record<string, unknown>) {
    await fetch("/api/admin/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSavedNotice("Enregistré !");
    setTimeout(() => setSavedNotice(""), 2000);
    load();
  }

  async function handleAddColor(e: React.FormEvent) {
    e.preventDefault();
    if (!newColorName.trim()) return;
    await postAction({
      type: "color_create",
      nameFr: newColorName,
      hexCode: newColorHex,
    });
    setNewColorName("");
  }

  async function handleAddShape(e: React.FormEvent) {
    e.preventDefault();
    if (!newShapeName.trim()) return;
    const slug = newShapeName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-");
    await postAction({
      type: "shape_create",
      slug,
      nameFr: newShapeName,
    });
    setNewShapeName("");
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-cocoa-900">
            Couleurs, Formes &amp; Tarifs
          </h1>
          <p className="text-sm text-cocoa-700/80">
            Gérez votre nuancier, les formes d&apos;ongles et les tarifs des
            prestations.
          </p>
        </div>
        {savedNotice && (
          <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-semibold text-emerald-800">
            {savedNotice}
          </span>
        )}
      </div>

      {/* Tarifs des Prestations */}
      <div className="rounded-3xl border border-blush-200 bg-white p-6 shadow-soft">
        <h2 className="mb-4 font-serif text-xl font-bold text-cocoa-900">
          Prestations &amp; Tarifs ({currency})
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {services.map((s) => (
            <div
              key={s.id}
              className="space-y-3 rounded-2xl border border-blush-100 bg-nude-50/60 p-4"
            >
              <input
                type="text"
                value={s.nameFr}
                onChange={(e) =>
                  setServices((prev) =>
                    prev.map((x) =>
                      x.id === s.id ? { ...x, nameFr: e.target.value } : x
                    )
                  )
                }
                className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm font-semibold"
              />
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={s.price}
                  onChange={(e) =>
                    setServices((prev) =>
                      prev.map((x) =>
                        x.id === s.id
                          ? { ...x, price: Number(e.target.value) }
                          : x
                      )
                    )
                  }
                  className="w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm font-bold text-gold-600"
                />
                <span className="text-sm font-semibold text-cocoa-700">
                  {currency}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  postAction({
                    type: "service_update",
                    id: s.id,
                    nameFr: s.nameFr,
                    price: s.price,
                  })
                }
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-cocoa-900 py-2 text-xs font-semibold text-white hover:bg-cocoa-800"
              >
                <Save className="h-3.5 w-3.5" />
                Enregistrer
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Palette de couleurs */}
      <div className="rounded-3xl border border-blush-200 bg-white p-6 shadow-soft">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold text-cocoa-900">
          <Palette className="h-5 w-5 text-blush-500" />
          Couleurs de vernis disponibles
        </h2>

        <form
          onSubmit={handleAddColor}
          className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-blush-50/70 p-4"
        >
          <input
            type="color"
            value={newColorHex}
            onChange={(e) => setNewColorHex(e.target.value)}
            className="h-10 w-14 cursor-pointer rounded-xl border border-blush-200 bg-white p-1"
          />
          <input
            type="text"
            required
            value={newColorName}
            onChange={(e) => setNewColorName(e.target.value)}
            placeholder="Nom de la couleur (ex: Rose Poudré)"
            className="min-w-[200px] flex-1 rounded-xl border border-blush-200 bg-white px-3.5 py-2 text-sm outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blush-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blush-600"
          >
            <Plus className="h-4 w-4" />
            Ajouter couleur
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colors.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-blush-100 bg-nude-50/50 p-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="h-8 w-8 shrink-0 rounded-full border border-white shadow"
                  style={{ backgroundColor: c.hexCode }}
                />
                <div>
                  <p className="text-sm font-semibold text-cocoa-900">
                    {c.nameFr}
                  </p>
                  <p className="text-[11px] uppercase text-cocoa-700/60">
                    {c.hexCode}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    postAction({
                      type: "color_update",
                      id: c.id,
                      active: !c.active,
                    })
                  }
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    c.active
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {c.active ? "Actif" : "Masqué"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    postAction({ type: "color_delete", id: c.id })
                  }
                  className="rounded-lg p-1 text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Formes d'ongles */}
      <div className="rounded-3xl border border-blush-200 bg-white p-6 shadow-soft">
        <h2 className="mb-4 font-serif text-xl font-bold text-cocoa-900">
          Formes d&apos;ongles
        </h2>
        <form onSubmit={handleAddShape} className="mb-4 flex gap-3">
          <input
            type="text"
            required
            value={newShapeName}
            onChange={(e) => setNewShapeName(e.target.value)}
            placeholder="Nouvelle forme (ex: Ballerine, Stiletto...)"
            className="flex-1 rounded-xl border border-blush-200 px-3.5 py-2 text-sm outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-cocoa-900 px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Ajouter
          </button>
        </form>

        <div className="flex flex-wrap gap-3">
          {shapes.map((sh) => (
            <div
              key={sh.id}
              className="flex items-center gap-2 rounded-2xl border border-blush-100 bg-nude-50 px-3.5 py-2 text-sm"
            >
              <span className="font-semibold text-cocoa-900">{sh.nameFr}</span>
              <button
                type="button"
                onClick={() =>
                  postAction({
                    type: "shape_update",
                    id: sh.id,
                    active: !sh.active,
                  })
                }
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  sh.active
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {sh.active ? "Actif" : "Masqué"}
              </button>
              <button
                type="button"
                onClick={() => postAction({ type: "shape_delete", id: sh.id })}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
