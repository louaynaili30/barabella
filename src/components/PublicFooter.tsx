import Link from "next/link";
import { MapPin, Phone, MessageCircle, Clock } from "lucide-react";
import { BarabellaLogo } from "./BarabellaLogo";
import { buildWaMeUrl } from "@/lib/whatsapp";

interface PublicFooterProps {
  settings: {
    salonName: string;
    logoUrl: string;
    phone: string;
    whatsappNumber: string;
    instagramUrl: string;
    address: string;
    openingHours: string;
  };
}

export function PublicFooter({ settings }: PublicFooterProps) {
  const waUrl = buildWaMeUrl(
    settings.whatsappNumber,
    `Bonjour ${settings.salonName}, j'aimerais avoir des renseignements.`
  );

  return (
    <footer
      id="contact"
      className="border-t border-blush-200 bg-gradient-to-b from-blush-100/80 via-blush-100 to-blush-200/70"
    >
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div className="space-y-3">
            <BarabellaLogo
              salonName={settings.salonName}
              logoUrl={settings.logoUrl}
            />
            <p className="text-sm leading-relaxed text-cocoa-700/90">
              Studio Nail Art dédié à la beauté de vos mains et de vos pieds.
              Choisissez votre prestation et réservez votre moment détente en
              ligne.
            </p>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h3 className="font-serif text-lg font-bold text-cocoa-900">
              Contact &amp; Horaires
            </h3>
            <ul className="space-y-2.5 text-sm text-cocoa-800">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blush-500" />
                <a
                  href={`tel:${settings.phone}`}
                  className="hover:text-blush-600"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-600" />
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blush-600"
                >
                  Discuter sur WhatsApp
                </a>
              </li>
              {settings.instagramUrl && (
                <li className="flex items-center gap-2.5">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0 text-blush-500"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blush-600"
                  >
                    Suivre sur Instagram
                  </a>
                </li>
              )}
              {settings.address && (
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-gold-500" />
                  <span>{settings.address}</span>
                </li>
              )}
              {settings.openingHours && (
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-gold-500" />
                  <span>{settings.openingHours}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h3 className="font-serif text-lg font-bold text-cocoa-900">
              Liens rapides
            </h3>
            <ul className="space-y-2 text-sm text-cocoa-800">
              <li>
                <Link href="/booking" className="hover:text-blush-600">
                  Prendre rendez-vous
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-blush-600">
                  Mes réalisations
                </Link>
              </li>
              <li>
                <Link href="/promotions" className="hover:text-blush-600">
                  Promotions du moment
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blush-600">
                  Contact &amp; Adresse
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-cocoa-700/60 hover:text-blush-600"
                >
                  Espace propriétaire
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-blush-200/70 pt-6 text-center text-xs text-cocoa-700/70">
          © {new Date().getFullYear()} {settings.salonName} — Nail Studio. Tous
          droits réservés.
        </div>
      </div>
    </footer>
  );
}
