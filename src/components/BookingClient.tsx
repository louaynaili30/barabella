"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  MessageCircle,
  PenLine,
} from "lucide-react";
import { fr } from "@/i18n/fr";
import { buildWaMeUrl } from "@/lib/whatsapp";

export interface ServiceItem {
  id: string;
  slug: string;
  nameFr: string;
  descriptionFr: string;
  price: number;
}

export interface ShapeItem {
  id: string;
  slug: string;
  nameFr: string;
}

export interface ColorItem {
  id: string;
  nameFr: string;
  hexCode: string;
}

export interface GalleryModelItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
}

interface DayAvailability {
  date: string;
  slots: string[];
}

interface ConfirmedBooking {
  id: string;
  clientName: string;
  clientPhone: string;
  serviceName: string;
  shapeName: string;
  colorSummary: string;
  modelType: string;
  modelTitle: string;
  date: string;
  time: string;
  price: number;
}

interface BookingClientProps {
  services: ServiceItem[];
  shapes: ShapeItem[];
  colors: ColorItem[];
  galleryModels: GalleryModelItem[];
  currency: string;
  salonWhatsapp: string;
  salonName: string;
}

function formatDateFr(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00`);
  return d.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function BookingClient({
  services,
  shapes,
  colors,
  galleryModels,
  currency,
  salonWhatsapp,
  salonName,
}: BookingClientProps) {
  const searchParams = useSearchParams();
  const initialModelId = searchParams.get("modelId") || "";

  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug || "hands");
  const [shapeSlug, setShapeSlug] = useState(shapes[0]?.slug || "almond");
  const [selectedColorIds, setSelectedColorIds] = useState<string[]>(() =>
    colors[0] ? [colors[0].id] : []
  );

  const [modelType, setModelType] = useState<"gallery" | "custom">(
    initialModelId && galleryModels.some((g) => g.id === initialModelId)
      ? "gallery"
      : "custom"
  );
  const [selectedModelId, setSelectedModelId] = useState<string>(
    initialModelId && galleryModels.some((g) => g.id === initialModelId)
      ? initialModelId
      : galleryModels[0]?.id || ""
  );
  const [customModelText, setCustomModelText] = useState("");

  const [availableDays, setAvailableDays] = useState<DayAvailability[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  async function loadAvailability() {
    setLoadingSlots(true);
    try {
      const res = await fetch("/api/availability?days=45");
      const data = await res.json();
      const days: DayAvailability[] = data.days || [];
      setAvailableDays(days);
      if (days.length > 0) {
        setSelectedDate(days[0].date);
        setSelectedTime(days[0].slots[0] || "");
      } else {
        setSelectedDate("");
        setSelectedTime("");
      }
    } catch {
      setError("Impossible de charger le calendrier des disponibilités.");
    } finally {
      setLoadingSlots(false);
    }
  }

  useEffect(() => {
    loadAvailability();
  }, []);

  const currentService = useMemo(
    () => services.find((s) => s.slug === serviceSlug) || services[0],
    [services, serviceSlug]
  );

  const currentShape = useMemo(
    () => shapes.find((s) => s.slug === shapeSlug) || shapes[0],
    [shapes, shapeSlug]
  );

  const selectedModel = useMemo(
    () => galleryModels.find((g) => g.id === selectedModelId) || null,
    [galleryModels, selectedModelId]
  );

  const colorSummary = useMemo(() => {
    const names = colors
      .filter((c) => selectedColorIds.includes(c.id))
      .map((c) => c.nameFr);
    return names.join(" + ") || "Au choix au studio";
  }, [colors, selectedColorIds]);

  function toggleColor(id: string) {
    setSelectedColorIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const currentDaySlots = useMemo(
    () => availableDays.find((d) => d.date === selectedDate)?.slots || [],
    [availableDays, selectedDate]
  );

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      setError("Veuillez sélectionner une date et un horaire.");
      return;
    }
    setError("");
    setSubmitting(true);

    const modelTitle =
      modelType === "gallery" && selectedModel
        ? selectedModel.title
        : customModelText.trim() || "Modèle personnalisé";

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientPhone,
          note,
          serviceSlug: currentService.slug,
          shapeSlug: currentShape.slug,
          colorSummary,
          modelType,
          galleryItemId:
            modelType === "gallery" && selectedModel ? selectedModel.id : null,
          modelTitle,
          date: selectedDate,
          time: selectedTime,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de la réservation.");
        if (res.status === 409) loadAvailability();
        setSubmitting(false);
        return;
      }

      setConfirmed(data.appointment);
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    const clientWaMsg = `Bonjour ${salonName}, je viens de réserver mon RDV (${confirmed.serviceName}, ${confirmed.date} à ${confirmed.time}). À bientôt !`;
    const waLink = buildWaMeUrl(salonWhatsapp, clientWaMsg);

    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-3xl border border-blush-200 bg-white p-7 text-center shadow-soft sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-cocoa-900">
            {fr.booking.confirmedTitle}
          </h1>
          <p className="mt-2 text-sm text-cocoa-700/85">
            {fr.booking.confirmedSubtitle}
          </p>

          <div className="mt-6 rounded-2xl border border-blush-100 bg-blush-50/60 p-5 text-left text-sm">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <span className="text-cocoa-700/70">Cliente :</span>{" "}
                <strong className="text-cocoa-900">
                  {confirmed.clientName}
                </strong>
              </div>
              <div>
                <span className="text-cocoa-700/70">Téléphone :</span>{" "}
                <strong className="text-cocoa-900">
                  {confirmed.clientPhone}
                </strong>
              </div>
              <div>
                <span className="text-cocoa-700/70">Prestation :</span>{" "}
                <strong className="text-cocoa-900">
                  {confirmed.serviceName}
                </strong>
              </div>
              <div>
                <span className="text-cocoa-700/70">Forme :</span>{" "}
                <strong className="text-cocoa-900">
                  {confirmed.shapeName}
                </strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-cocoa-700/70">Couleur(s) :</span>{" "}
                <strong className="text-cocoa-900">
                  {confirmed.colorSummary}
                </strong>
              </div>
              {confirmed.modelTitle && (
                <div className="sm:col-span-2">
                  <span className="text-cocoa-700/70">Modèle :</span>{" "}
                  <strong className="text-cocoa-900">
                    {confirmed.modelTitle}
                  </strong>
                </div>
              )}
              <div>
                <span className="text-cocoa-700/70">Date &amp; Heure :</span>{" "}
                <strong className="text-blush-600">
                  {formatDateFr(confirmed.date)} à {confirmed.time}
                </strong>
              </div>
              <div>
                <span className="text-cocoa-700/70">Tarif :</span>{" "}
                <strong className="text-gold-600">
                  {confirmed.price} {currency}
                </strong>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Envoyer un message sur WhatsApp
            </a>
            <Link
              href="/"
              className="rounded-full border border-blush-200 px-6 py-3 text-sm font-semibold text-cocoa-800 transition hover:bg-blush-50"
            >
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="mb-9 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blush-300 bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blush-600 shadow-sm">
          <Calendar className="h-3.5 w-3.5" />
          Rendez-vous {salonName}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-cocoa-900 sm:text-4xl">
          {fr.booking.title}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-cocoa-700/85">
          Choisissez votre prestation, la forme, vos couleurs et le modèle
          souhaité, puis sélectionnez votre créneau.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleConfirm}
          className="space-y-6 rounded-3xl border border-blush-200 bg-white/95 p-6 shadow-rose backdrop-blur lg:col-span-7"
        >
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* 1. Prestation : Mains / Pieds / Les deux */}
          <div>
            <h2 className="mb-3 flex items-center gap-2.5 font-serif text-lg font-bold text-cocoa-900">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blush-500 text-xs font-sans font-bold text-white">
                1
              </span>
              Zone souhaitée
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {services.map((s) => {
                const active = s.slug === serviceSlug;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setServiceSlug(s.slug)}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? "border-blush-500 bg-blush-100/80 ring-2 ring-blush-300 shadow-sm"
                        : "border-blush-200/80 bg-blush-50/40 hover:border-blush-400 hover:bg-blush-50"
                    }`}
                  >
                    <span className="text-sm font-semibold text-cocoa-900">
                      {s.nameFr}
                    </span>
                    <span className="mt-1 text-xs font-bold text-blush-600">
                      {s.price} {currency}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Forme : uniquement le nom du type */}
          <div>
            <h2 className="mb-3 flex items-center gap-2.5 font-serif text-lg font-bold text-cocoa-900">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blush-500 text-xs font-sans font-bold text-white">
                2
              </span>
              Forme des ongles
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {shapes.map((sh) => {
                const active = sh.slug === shapeSlug;
                return (
                  <button
                    key={sh.id}
                    type="button"
                    onClick={() => setShapeSlug(sh.slug)}
                    className={`flex items-center justify-center rounded-2xl border px-3.5 py-3 text-sm font-semibold transition ${
                      active
                        ? "border-blush-500 bg-blush-100/85 text-blush-600 ring-2 ring-blush-300 shadow-sm"
                        : "border-blush-200/80 bg-blush-50/40 text-cocoa-800 hover:border-blush-400 hover:bg-blush-50"
                    }`}
                  >
                    {sh.nameFr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Couleur(s) */}
          <div>
            <h2 className="mb-2 flex items-center gap-2.5 font-serif text-lg font-bold text-cocoa-900">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blush-500 text-xs font-sans font-bold text-white">
                3
              </span>
              Couleur(s) souhaitée(s)
            </h2>
            <p className="mb-3 text-xs text-cocoa-700/75">
              Sélectionnez une ou plusieurs teintes de notre nuancier.
            </p>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((c) => {
                const selected = selectedColorIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleColor(c.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      selected
                        ? "border-blush-500 bg-blush-100 text-cocoa-900 ring-2 ring-blush-300"
                        : "border-blush-200 bg-white text-cocoa-700 hover:border-blush-400 hover:bg-blush-50"
                    }`}
                  >
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-full border border-white shadow-sm"
                      style={{ backgroundColor: c.hexCode }}
                    >
                      {selected && <Check className="h-2.5 w-2.5 text-white" />}
                    </span>
                    {c.nameFr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Modèle : Depuis Mes réalisations OU Modèle personnalisé */}
          <div className="space-y-3 border-t border-blush-200/70 pt-5">
            <h2 className="flex items-center gap-2.5 font-serif text-lg font-bold text-cocoa-900">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blush-500 text-xs font-sans font-bold text-white">
                4
              </span>
              Modèle souhaité
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setModelType("gallery")}
                className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-semibold transition sm:text-sm ${
                  modelType === "gallery"
                    ? "border-blush-500 bg-blush-100/85 text-blush-600 ring-2 ring-blush-300"
                    : "border-blush-200 bg-white text-cocoa-800 hover:bg-blush-50"
                }`}
              >
                <ImageIcon className="h-4 w-4" />
                Modèle de la galerie
              </button>
              <button
                type="button"
                onClick={() => setModelType("custom")}
                className={`flex items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-semibold transition sm:text-sm ${
                  modelType === "custom"
                    ? "border-blush-500 bg-blush-100/85 text-blush-600 ring-2 ring-blush-300"
                    : "border-blush-200 bg-white text-cocoa-800 hover:bg-blush-50"
                }`}
              >
                <PenLine className="h-4 w-4" />
                Modèle personnalisé
              </button>
            </div>

            {modelType === "gallery" ? (
              galleryModels.length === 0 ? (
                <p className="rounded-xl bg-nude-100 p-3 text-xs text-cocoa-700">
                  Aucun modèle publié dans Mes réalisations pour le moment.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {galleryModels.map((item) => {
                    const active = item.id === selectedModelId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedModelId(item.id)}
                        className={`overflow-hidden rounded-2xl border text-left transition ${
                          active
                            ? "border-blush-500 ring-2 ring-blush-300"
                            : "border-blush-100 hover:border-blush-300"
                        }`}
                      >
                        <div className="aspect-square w-full overflow-hidden bg-nude-50">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-2">
                          <p className="line-clamp-1 text-xs font-semibold text-cocoa-900">
                            {item.title}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )
            ) : (
              <textarea
                rows={2}
                value={customModelText}
                onChange={(e) => setCustomModelText(e.target.value)}
                placeholder="Décrivez votre modèle personnalisé (ex: French blanche, strass dorés, effet babyboomer...)"
                className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
              />
            )}
          </div>

          {/* 5. Date & Heure */}
          <div className="space-y-4 border-t border-blush-200/70 pt-5">
            <h2 className="flex items-center gap-2.5 font-serif text-lg font-bold text-cocoa-900">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blush-500 text-xs font-sans font-bold text-white">
                5
              </span>
              {fr.booking.chooseDate}
            </h2>
            {loadingSlots ? (
              <p className="text-sm text-cocoa-700/70">
                Chargement des dates disponibles...
              </p>
            ) : availableDays.length === 0 ? (
              <p className="rounded-xl bg-nude-100 p-4 text-sm text-cocoa-700">
                Aucun créneau disponible prochainement. Contactez-nous sur
                WhatsApp !
              </p>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {availableDays.map((d) => {
                  const active = d.date === selectedDate;
                  return (
                    <button
                      key={d.date}
                      type="button"
                      onClick={() => {
                        setSelectedDate(d.date);
                        setSelectedTime(d.slots[0] || "");
                      }}
                      className={`shrink-0 rounded-2xl border px-3.5 py-2.5 text-center text-xs font-semibold transition ${
                        active
                          ? "border-blush-500 bg-blush-500 text-white shadow-soft"
                          : "border-blush-200 bg-nude-50 text-cocoa-800 hover:border-blush-400"
                      }`}
                    >
                      <div className="capitalize">{formatDateFr(d.date)}</div>
                      <div
                        className={`mt-0.5 text-[10px] ${
                          active ? "text-white/90" : "text-cocoa-700/60"
                        }`}
                      >
                        {d.slots.length} créneau{d.slots.length > 1 ? "x" : ""}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedDate && (
              <div>
                <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold text-cocoa-900">
                  <Clock className="h-4 w-4 text-blush-500" />
                  {fr.booking.chooseTime}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {currentDaySlots.map((slot) => {
                    const active = slot === selectedTime;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                          active
                            ? "border-blush-500 bg-blush-500 text-white shadow-soft"
                            : "border-blush-200 bg-white text-cocoa-800 hover:border-blush-400 hover:bg-blush-50"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 6. Coordonnées */}
          <div className="space-y-4 border-t border-blush-200/70 pt-5">
            <h2 className="flex items-center gap-2.5 font-serif text-lg font-bold text-cocoa-900">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blush-500 text-xs font-sans font-bold text-white">
                6
              </span>
              {fr.booking.yourInfo}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-cocoa-800">
                  {fr.booking.fullName} *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex: Amira Ben Salah"
                  className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-cocoa-800">
                  {fr.booking.phone} *
                </label>
                <input
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="Ex: 20 123 456"
                  className="w-full rounded-xl border border-blush-200 px-3.5 py-2.5 text-sm outline-none focus:border-blush-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa-800">
                {fr.booking.note}
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Remarque particulière pour votre rendez-vous..."
                className="w-full rounded-xl border border-blush-200 px-3.5 py-2 text-sm outline-none focus:border-blush-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !selectedDate || !selectedTime}
            className="w-full rounded-full bg-gradient-to-r from-blush-600 via-blush-500 to-blush-400 py-3.5 text-sm font-semibold text-white shadow-rose transition hover:opacity-95 disabled:opacity-50"
          >
            {submitting ? "Confirmation en cours..." : fr.booking.confirm}
          </button>
        </form>

        {/* Récapitulatif */}
        <div className="h-fit rounded-3xl border border-blush-200 bg-gradient-to-b from-white to-blush-100/60 p-6 shadow-rose lg:sticky lg:top-24 lg:col-span-5">
          <h2 className="mb-4 font-serif text-xl font-bold text-cocoa-900">
            Récapitulatif de votre rendez-vous
          </h2>

          {modelType === "gallery" && selectedModel && (
            <div className="mb-4 overflow-hidden rounded-2xl border border-blush-100 bg-blush-50">
              <img
                src={selectedModel.imageUrl}
                alt={selectedModel.title}
                className="h-44 w-full object-cover"
              />
              <p className="px-3 py-2 text-xs font-semibold text-cocoa-900">
                Modèle choisi : {selectedModel.title}
              </p>
            </div>
          )}

          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between border-b border-blush-100 pb-2">
              <dt className="text-cocoa-700/75">Prestation</dt>
              <dd className="font-semibold text-cocoa-900">
                {currentService?.nameFr}
              </dd>
            </div>
            <div className="flex justify-between border-b border-blush-100 pb-2">
              <dt className="text-cocoa-700/75">Forme</dt>
              <dd className="font-semibold text-cocoa-900">
                {currentShape?.nameFr}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-blush-100 pb-2">
              <dt className="shrink-0 text-cocoa-700/75">Couleur(s)</dt>
              <dd className="text-right font-semibold text-cocoa-900">
                {colorSummary}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-blush-100 pb-2">
              <dt className="shrink-0 text-cocoa-700/75">Modèle</dt>
              <dd className="text-right font-semibold text-cocoa-900">
                {modelType === "gallery" && selectedModel
                  ? selectedModel.title
                  : customModelText.trim() || "Personnalisé"}
              </dd>
            </div>
            {selectedDate && selectedTime && (
              <div className="flex justify-between border-b border-blush-100 pb-2">
                <dt className="text-cocoa-700/75">Créneau</dt>
                <dd className="font-semibold text-blush-600">
                  {formatDateFr(selectedDate)} à {selectedTime}
                </dd>
              </div>
            )}
            <div className="flex justify-between pt-1 text-base">
              <dt className="font-bold text-cocoa-900">Total</dt>
              <dd className="font-serif text-xl font-bold text-blush-600">
                {currentService?.price} {currency}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
