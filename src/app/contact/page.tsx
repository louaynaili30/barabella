import Link from "next/link";
import { Calendar, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { buildWaMeUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await prisma.salonSettings.findUnique({ where: { id: 1 } });

  const safeSettings = settings || {
    salonName: "BARABELLA",
    logoUrl: "/images/barabella-logo.jpg",
    phone: "+216 20 000 000",
    whatsappNumber: "21620000000",
    instagramUrl: "https://instagram.com/barabella.studio",
    address: "Les Berges du Lac, Tunis",
    openingHours: "Lundi - Samedi : 09h30 - 19h00",
  };

  const waUrl = buildWaMeUrl(
    safeSettings.whatsappNumber,
    `Bonjour ${safeSettings.salonName}, j'aimerais prendre contact avec le studio.`
  );

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader
        salonName={safeSettings.salonName}
        logoUrl={safeSettings.logoUrl}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blush-300 bg-white/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-blush-600 shadow-sm">
            <MapPin className="h-3.5 w-3.5" />
            Contact &amp; Studio
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-cocoa-900 sm:text-4xl">
            Contacter {safeSettings.salonName}
          </h1>
          <p className="mt-2 text-sm text-cocoa-700/85 sm:text-base">
            Une question sur une prestation ou un créneau ? Écrivez-nous ou
            passez au studio.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-3xl border border-blush-200 bg-gradient-to-b from-white to-blush-50/80 p-6 shadow-rose">
            <h2 className="font-serif text-2xl font-bold text-cocoa-900">
              Nos coordonnées
            </h2>

            <div className="space-y-4 pt-2 text-sm text-cocoa-800">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-blush-100 p-2.5 text-blush-600">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-cocoa-700/65">
                    Téléphone
                  </p>
                  <a
                    href={`tel:${safeSettings.phone}`}
                    className="font-semibold hover:text-blush-600"
                  >
                    {safeSettings.phone}
                  </a>
                </div>
              </div>

              {safeSettings.address && (
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-gold-300/30 p-2.5 text-gold-600">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-cocoa-700/65">
                      Adresse
                    </p>
                    <p className="font-semibold">{safeSettings.address}</p>
                  </div>
                </div>
              )}

              {safeSettings.openingHours && (
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-nude-100 p-2.5 text-cocoa-800">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-cocoa-700/65">
                      Horaires
                    </p>
                    <p className="font-semibold">{safeSettings.openingHours}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 pt-4 sm:flex-row">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp Direct
              </a>

              {safeSettings.instagramUrl && (
                <a
                  href={safeSettings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-blush-300 bg-blush-50 px-5 py-3 text-sm font-semibold text-blush-600 transition hover:bg-blush-100"
                >
                  Instagram
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-blush-200 bg-gradient-to-b from-blush-100/80 to-white p-6 shadow-rose">
            <div>
              <div className="mb-4 aspect-[16/10] overflow-hidden rounded-2xl border-2 border-white shadow-soft">
                <img
                  src="/images/barabella-studio.jpg"
                  alt={safeSettings.salonName}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <h2 className="font-serif text-xl font-bold text-cocoa-900">
                Prête pour votre manucure ?
              </h2>
              <p className="mt-1 text-sm text-cocoa-700/80">
                Choisissez votre prestation, vos couleurs et votre créneau en
                moins d&apos;une minute.
              </p>
            </div>

            <Link
              href="/booking"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blush-600 via-blush-500 to-blush-400 py-3 text-sm font-semibold text-white shadow-rose transition hover:opacity-95"
            >
              <Calendar className="h-4 w-4" />
              Réserver mon rendez-vous
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter settings={safeSettings} />
    </div>
  );
}
