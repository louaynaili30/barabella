import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Heart,
  Image as ImageIcon,
  Palette,
  Percent,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { fr } from "@/i18n/fr";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const today = new Date().toISOString().slice(0, 10);

  const [settings, latestGallery, activePromos] = await Promise.all([
    prisma.salonSettings.findUnique({ where: { id: 1 } }),
    prisma.galleryItem.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.promotion.findMany({
      where: {
        active: true,
        startDate: { lte: today },
        endDate: { gte: today },
      },
      orderBy: { endDate: "asc" },
      take: 2,
    }),
  ]);

  const safeSettings = settings || {
    salonName: "BARABELLA",
    tagline: "BARABELLA, Votre beauté commence au bout des doigts",
    logoUrl: "/images/barabella-logo.jpg",
    phone: "+216 20 000 000",
    whatsappNumber: "21620000000",
    instagramUrl: "https://instagram.com/barabella.studio",
    address: "Les Berges du Lac, Tunis",
    openingHours: "Lundi - Samedi : 09h30 - 19h00",
    currency: "DT",
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Bannière Promo active */}
      {activePromos.length > 0 && (
        <div className="bg-gradient-to-r from-blush-600 via-blush-500 to-blush-400 px-4 py-2.5 text-center text-xs font-semibold text-white shadow-sm sm:text-sm">
          <Link
            href="/promotions"
            className="inline-flex items-center gap-2 hover:underline"
          >
            <Percent className="h-3.5 w-3.5" />
            <span>
              {activePromos[0].title}
              {activePromos[0].discountPercent > 0
                ? ` (-${activePromos[0].discountPercent}%)`
                : ""}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <PublicHeader
        salonName={safeSettings.salonName}
        logoUrl={safeSettings.logoUrl}
      />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-br from-blush-200/75 via-blush-100/80 to-blush-50 py-14 sm:py-22">
          {/* Halos décoratifs roses */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blush-300/45 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-blush-300/35 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-12">
            <div className="space-y-6 text-center lg:col-span-7 lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-blush-300 bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-blush-600 shadow-sm">
                <Heart className="h-3.5 w-3.5 fill-blush-500 text-blush-500" />
                {fr.hero.badge}
              </span>

              <h1 className="font-serif text-4xl font-bold leading-tight text-cocoa-900 sm:text-5xl lg:text-6xl">
                {safeSettings.tagline}
              </h1>

              <p className="mx-auto max-w-xl text-sm leading-relaxed text-cocoa-800/85 sm:text-base lg:mx-0">
                Bienvenue chez{" "}
                <strong className="text-blush-600">
                  {safeSettings.salonName}
                </strong>
                . Choisissez votre prestation mains ou pieds, la forme
                d&apos;ongles, vos teintes préférées et votre modèle parmi nos
                réalisations, puis réservez votre créneau en ligne.
              </p>

              <div className="flex flex-col justify-center gap-3.5 sm:flex-row lg:justify-start">
                <Link
                  href="/booking"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blush-600 via-blush-500 to-blush-400 px-8 py-3.5 text-sm font-semibold text-white shadow-rose transition hover:scale-[1.01] hover:opacity-95"
                >
                  <Calendar className="h-4 w-4" />
                  {fr.hero.cta}
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-blush-300 bg-white/90 px-7 py-3.5 text-sm font-semibold text-blush-600 shadow-sm transition hover:bg-blush-100"
                >
                  <ImageIcon className="h-4 w-4 text-blush-500" />
                  {fr.hero.secondaryCta}
                </Link>
              </div>
            </div>

            {/* Studio Image */}
            <div className="relative mx-auto w-full max-w-md lg:col-span-5">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2.6rem] bg-gradient-to-tr from-blush-300/60 via-blush-200/40 to-gold-300/30 blur-lg"
              />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2.3rem] border-4 border-white ring-2 ring-blush-200 shadow-rose">
                <img
                  src="/images/barabella-studio.jpg"
                  alt={`${safeSettings.salonName} Studio`}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="absolute -bottom-4 -left-3 rounded-2xl border border-blush-200 bg-white/95 px-5 py-3 shadow-rose backdrop-blur sm:-left-6">
                <p className="font-serif text-base font-bold text-cocoa-900">
                  {safeSettings.salonName}
                </p>
                <p className="text-xs font-medium text-blush-600">
                  Beauté des Mains &amp; des Pieds
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PRÉSENTATION DU SALON */}
        <section className="mx-auto max-w-6xl px-4 py-14">
          <div className="mb-8 text-center">
            <span className="inline-block rounded-full bg-blush-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-blush-600">
              L&apos;expérience {safeSettings.salonName}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-cocoa-900">
              Sublimez vos mains &amp; vos pieds
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: Palette,
                title: "Couleurs & Formes au Choix",
                desc: "Sélectionnez mains, pieds ou les deux, la forme d'ongles souhaitée, vos teintes et votre modèle préféré.",
                href: "/booking",
                cta: "Réserver maintenant",
              },
              {
                icon: Heart,
                title: "Soin Mains & Pieds",
                desc: "Des produits de haute qualité et une attention délicate pour sublimer vos ongles au quotidien.",
                href: "/gallery",
                cta: "Voir nos réalisations",
              },
              {
                icon: ShieldCheck,
                title: "Réservation Instantanée",
                desc: "Consultez nos créneaux disponibles en temps réel et recevez une confirmation rapide.",
                href: "/booking",
                cta: "Choisir un créneau",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group rounded-3xl border border-blush-200 bg-gradient-to-b from-white to-blush-100/60 p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-blush-400 hover:shadow-rose"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blush-500 to-blush-400 text-white shadow-soft">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-cocoa-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-cocoa-700/85">
                    {item.desc}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-blush-600 group-hover:underline">
                    {item.cta}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* APERÇU MES RÉALISATIONS */}
        {latestGallery.length > 0 && (
          <section className="border-y border-blush-200/70 bg-gradient-to-b from-blush-100/55 via-blush-50/70 to-blush-100/45 py-14">
            <div className="mx-auto max-w-6xl px-4">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blush-600 shadow-sm">
                    Galerie du studio
                  </span>
                  <h2 className="mt-2 font-serif text-3xl font-bold text-cocoa-900">
                    {fr.gallery.title}
                  </h2>
                  <p className="mt-1 text-sm text-cocoa-700/80">
                    {fr.gallery.subtitle}
                  </p>
                </div>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-1.5 rounded-full border border-blush-300 bg-white px-5 py-2 text-sm font-semibold text-blush-600 shadow-sm transition hover:bg-blush-100"
                >
                  Tout voir
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {latestGallery.map((item) => (
                  <Link
                    key={item.id}
                    href="/gallery"
                    className="group relative aspect-square overflow-hidden rounded-3xl border-2 border-white bg-white shadow-soft ring-1 ring-blush-200 transition hover:-translate-y-1 hover:shadow-rose"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blush-700/85 via-blush-700/30 to-transparent p-3.5">
                      <p className="line-clamp-1 text-xs font-semibold text-white">
                        {item.title}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* APERÇU PROMOTIONS */}
        {activePromos.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 py-14 pb-16">
            <div className="relative overflow-hidden rounded-3xl border border-blush-300/70 bg-gradient-to-r from-blush-500 via-blush-400 to-blush-300 p-7 text-white shadow-rose sm:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-2xl"
              />
              <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1 text-xs font-semibold text-blush-600 shadow-sm">
                    <Percent className="h-3.5 w-3.5" />
                    Offre du moment
                  </span>
                  <h2 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">
                    {activePromos[0].title}
                  </h2>
                  <p className="mt-1.5 max-w-xl text-sm text-white/95">
                    {activePromos[0].description}
                  </p>
                </div>
                <Link
                  href="/promotions"
                  className="shrink-0 rounded-full bg-white px-7 py-3 text-sm font-semibold text-blush-600 shadow-soft transition hover:bg-blush-50"
                >
                  Voir les promotions
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>

      <PublicFooter settings={safeSettings} />
    </div>
  );
}
