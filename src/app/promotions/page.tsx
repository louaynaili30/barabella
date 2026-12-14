import Link from "next/link";
import { Calendar, Percent } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { fr } from "@/i18n/fr";

export const dynamic = "force-dynamic";

export default async function PromotionsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [settings, promotions] = await Promise.all([
    prisma.salonSettings.findUnique({ where: { id: 1 } }),
    prisma.promotion.findMany({
      where: {
        active: true,
        startDate: { lte: today },
        endDate: { gte: today },
      },
      orderBy: { endDate: "asc" },
    }),
  ]);

  const safeSettings = settings || {
    salonName: "BARABELLA",
    logoUrl: "/images/barabella-logo.jpg",
    phone: "+216 20 000 000",
    whatsappNumber: "21620000000",
    instagramUrl: "",
    address: "",
    openingHours: "",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader
        salonName={safeSettings.salonName}
        logoUrl={safeSettings.logoUrl}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blush-300 bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blush-600 shadow-sm">
            <Percent className="h-3.5 w-3.5" />
            Offres Spéciales
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-cocoa-900 sm:text-4xl">
            {fr.promotions.title}
          </h1>
          <p className="mt-2 text-sm text-cocoa-700/85 sm:text-base">
            {fr.promotions.subtitle}
          </p>
        </div>

        {promotions.length === 0 ? (
          <div className="rounded-3xl border border-blush-200 bg-white/95 p-10 text-center shadow-rose">
            <p className="text-sm text-cocoa-700/80">{fr.promotions.empty}</p>
            <Link
              href="/booking"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blush-600 via-blush-500 to-blush-400 px-6 py-2.5 text-sm font-semibold text-white shadow-soft"
            >
              Réserver maintenant
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {promotions.map((promo) => (
              <div
                key={promo.id}
                className="overflow-hidden rounded-3xl border border-blush-200 bg-gradient-to-b from-white to-blush-50/70 shadow-rose"
              >
                {promo.imageUrl && (
                  <div className="relative h-56 w-full overflow-hidden bg-blush-50">
                    <img
                      src={promo.imageUrl}
                      alt={promo.title}
                      className="h-full w-full object-cover"
                    />
                    {promo.discountPercent > 0 && (
                      <span className="absolute right-4 top-4 rounded-full bg-gradient-to-r from-blush-600 to-blush-400 px-3.5 py-1 text-sm font-bold text-white shadow">
                        -{promo.discountPercent}%
                      </span>
                    )}
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif text-2xl font-bold text-cocoa-900">
                      {promo.title}
                    </h2>
                    {!promo.imageUrl && promo.discountPercent > 0 && (
                      <span className="rounded-full bg-blush-100 px-3 py-1 text-sm font-bold text-blush-600">
                        -{promo.discountPercent}%
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-cocoa-700/85">
                    {promo.description}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blush-200/70 pt-4">
                    <span className="text-xs font-medium text-cocoa-700/75">
                      {fr.promotions.validUntil} {promo.endDate}
                    </span>
                    <Link
                      href="/booking"
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blush-600 to-blush-400 px-5 py-2 text-xs font-semibold text-white shadow-soft transition hover:opacity-95"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      En profiter
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <PublicFooter settings={safeSettings} />
    </div>
  );
}
