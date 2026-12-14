import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { BookingClient } from "@/components/BookingClient";

export const dynamic = "force-dynamic";

export default async function BookingPage() {
  const [settings, services, shapes, colors, galleryModels] = await Promise.all([
    prisma.salonSettings.findUnique({ where: { id: 1 } }),
    prisma.service.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.nailShape.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.nailColor.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.galleryItem.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, category: true, imageUrl: true },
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
    currency: "DT",
  };

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader
        salonName={safeSettings.salonName}
        logoUrl={safeSettings.logoUrl}
      />
      <main className="flex-1 bg-gradient-to-b from-blush-100/70 via-blush-50 to-blush-100/60">
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-cocoa-700">
              Chargement...
            </div>
          }
        >
          <BookingClient
            services={services}
            shapes={shapes}
            colors={colors}
            galleryModels={galleryModels}
            currency={safeSettings.currency}
            salonWhatsapp={safeSettings.whatsappNumber}
            salonName={safeSettings.salonName}
          />
        </Suspense>
      </main>
      <PublicFooter settings={safeSettings} />
    </div>
  );
}
