import { prisma } from "@/lib/prisma";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { GalleryGrid } from "@/components/GalleryGrid";
import { fr } from "@/i18n/fr";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [settings, rawItems] = await Promise.all([
    prisma.salonSettings.findUnique({ where: { id: 1 } }),
    prisma.galleryItem.findMany({
      orderBy: { createdAt: "desc" },
      include: { reviews: { orderBy: { createdAt: "desc" } } },
    }),
  ]);

  const items = rawItems.map((entry) => ({
    id: entry.id,
    title: entry.title,
    category: entry.category,
    imageUrl: entry.imageUrl,
    likesCount: entry.likesCount,
    reviews: entry.reviews.map((rev) => ({
      id: rev.id,
      authorName: rev.authorName,
      rating: rev.rating,
      comment: rev.comment,
      createdAt: rev.createdAt.toISOString(),
    })),
  }));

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
          <span className="inline-block rounded-full border border-blush-300 bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blush-600 shadow-sm">
            Galerie du studio
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-cocoa-900 sm:text-4xl">
            {fr.gallery.title}
          </h1>
          <p className="mt-2 text-sm text-cocoa-700/85 sm:text-base">
            {fr.gallery.subtitle}
          </p>
        </div>

        <GalleryGrid items={items} />
      </main>

      <PublicFooter settings={safeSettings} />
    </div>
  );
}
