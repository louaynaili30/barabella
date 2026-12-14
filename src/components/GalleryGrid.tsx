"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MessageSquare, Send, Star, X } from "lucide-react";
import { fr } from "@/i18n/fr";

export interface GalleryReviewType {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface GalleryItemType {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  likesCount: number;
  reviews: GalleryReviewType[];
}

const LIKES_STORAGE_KEY = "barabella_liked_gallery";

export function GalleryGrid({ items: initialItems }: { items: GalleryItemType[] }) {
  const [items, setItems] = useState<GalleryItemType[]>(initialItems);
  const [filter, setFilter] = useState<"all" | "hands" | "feet">("all");
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LIKES_STORAGE_KEY);
      if (saved) setLikedIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const lightbox = items.find((i) => i.id === lightboxId) || null;

  async function toggleLike(id: string, e?: React.MouseEvent) {
    if (e) e.stopPropagation();
    const isLiked = likedIds.includes(id);
    const action = isLiked ? "unlike" : "like";
    const nextLiked = isLiked
      ? likedIds.filter((x) => x !== id)
      : [...likedIds, id];
    setLikedIds(nextLiked);
    try {
      localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(nextLiked));
    } catch {
      // ignore
    }

    const res = await fetch(`/api/gallery/${id}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) =>
        prev.map((it) =>
          it.id === id ? { ...it, likesCount: data.likesCount } : it
        )
      );
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!lightbox) return;
    setSubmitting(true);
    setReviewError("");
    try {
      const res = await fetch(`/api/gallery/${lightbox.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorName, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Impossible d'envoyer votre avis.");
        return;
      }
      setItems((prev) =>
        prev.map((it) =>
          it.id === lightbox.id
            ? { ...it, reviews: [data, ...it.reviews] }
            : it
        )
      );
      setAuthorName("");
      setRating(5);
      setComment("");
    } catch {
      setReviewError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  }

  const filtered = items.filter((item) =>
    filter === "all" ? true : item.category === filter
  );

  return (
    <div>
      {/* Filtres */}
      <div className="mb-8 flex justify-center gap-2">
        {[
          { key: "all", label: fr.gallery.all },
          { key: "hands", label: fr.gallery.hands },
          { key: "feet", label: fr.gallery.feet },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as "all" | "hands" | "feet")}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              filter === tab.key
                ? "bg-gradient-to-r from-blush-600 via-blush-500 to-blush-400 text-white shadow-rose"
                : "border border-blush-300 bg-white text-cocoa-800 hover:bg-blush-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-cocoa-700/75">
          {fr.gallery.empty}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => {
            const isLiked = likedIds.includes(item.id);
            return (
              <div
                key={item.id}
                onClick={() => setLightboxId(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setLightboxId(item.id);
                }}
                className="group relative cursor-pointer overflow-hidden rounded-3xl border border-blush-200 bg-gradient-to-b from-white to-blush-50/70 shadow-soft transition hover:-translate-y-0.5 hover:border-blush-400 hover:shadow-rose focus:outline-none"
              >
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-blush-600 shadow-sm">
                    {item.category === "hands" ? "Mains" : "Pieds"}
                  </span>
                </div>

                <div className="p-3">
                  <p className="line-clamp-1 text-xs font-semibold text-cocoa-900 sm:text-sm">
                    {item.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-cocoa-700">
                    <button
                      type="button"
                      onClick={(e) => toggleLike(item.id, e)}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition ${
                        isLiked
                          ? "bg-blush-100 font-semibold text-blush-600"
                          : "hover:bg-blush-50"
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isLiked ? "fill-blush-500 text-blush-500" : ""
                        }`}
                      />
                      {item.likesCount}
                    </button>
                    <span className="inline-flex items-center gap-1 text-cocoa-700/80">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {item.reviews.length} avis
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox avec J'aime & Avis */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxId(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxId(null)}
              aria-label="Fermer"
              className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-cocoa-900 shadow hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center justify-center bg-nude-50 md:w-1/2">
              <img
                src={lightbox.imageUrl}
                alt={lightbox.title}
                className="max-h-[45vh] w-full object-contain md:max-h-[90vh]"
              />
            </div>

            <div className="flex flex-1 flex-col overflow-y-auto p-5 md:w-1/2">
              <div className="flex items-start justify-between gap-2 pr-8">
                <div>
                  <span className="inline-block rounded-full bg-blush-100 px-2.5 py-0.5 text-[11px] font-semibold text-blush-600">
                    {lightbox.category === "hands" ? "Mains" : "Pieds"}
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-bold text-cocoa-900">
                    {lightbox.title}
                  </h3>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-b border-blush-100 pb-3">
                <button
                  type="button"
                  onClick={() => toggleLike(lightbox.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    likedIds.includes(lightbox.id)
                      ? "border-blush-400 bg-blush-50 text-blush-600"
                      : "border-blush-200 bg-white text-cocoa-800 hover:bg-blush-50"
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      likedIds.includes(lightbox.id)
                        ? "fill-blush-500 text-blush-500"
                        : ""
                    }`}
                  />
                  J&apos;aime ({lightbox.likesCount})
                </button>
                <Link
                  href={`/booking?modelId=${lightbox.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blush-600 to-blush-400 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                >
                  Réserver ce modèle
                </Link>
              </div>

              {/* Liste des avis */}
              <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
                <h4 className="text-xs font-bold uppercase tracking-wider text-cocoa-700/75">
                  Avis des clientes ({lightbox.reviews.length})
                </h4>
                {lightbox.reviews.length === 0 ? (
                  <p className="rounded-2xl bg-nude-50 p-3 text-xs text-cocoa-700/80">
                    Aucun avis pour le moment. Soyez la première à donner votre
                    avis !
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {lightbox.reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-blush-100 bg-nude-50/70 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-cocoa-900">
                            {rev.authorName}
                          </span>
                          <div className="flex items-center gap-0.5 text-gold-500">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star
                                key={idx}
                                className="h-3 w-3 fill-gold-500"
                              />
                            ))}
                          </div>
                        </div>
                        <p className="mt-1 text-xs text-cocoa-800">
                          {rev.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Formulaire d'avis */}
              <form
                onSubmit={handleReviewSubmit}
                className="mt-4 space-y-2.5 border-t border-blush-100 pt-3"
              >
                <p className="text-xs font-bold text-cocoa-900">
                  Laisser un avis
                </p>
                {reviewError && (
                  <p className="text-xs text-red-600">{reviewError}</p>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Votre prénom"
                    className="flex-1 rounded-xl border border-blush-200 px-3 py-1.5 text-xs outline-none focus:border-blush-400"
                  />
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRating(n)}
                        className="p-0.5"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            n <= rating
                              ? "fill-gold-500 text-gold-500"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Votre commentaire..."
                    className="flex-1 rounded-xl border border-blush-200 px-3 py-1.5 text-xs outline-none focus:border-blush-400"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1 rounded-xl bg-blush-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blush-600 disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Envoyer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
