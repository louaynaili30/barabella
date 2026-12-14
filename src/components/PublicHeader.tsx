"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, Menu, X } from "lucide-react";
import { BarabellaLogo } from "./BarabellaLogo";
import { fr } from "@/i18n/fr";

interface PublicHeaderProps {
  salonName?: string;
  logoUrl?: string;
}

export function PublicHeader({
  salonName = "BARABELLA",
  logoUrl = "/images/barabella-logo.jpg",
}: PublicHeaderProps) {
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: fr.nav.home },
    { href: "/booking", label: fr.nav.booking },
    { href: "/gallery", label: fr.nav.gallery },
    { href: "/promotions", label: fr.nav.promotions },
    { href: "/contact", label: fr.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-blush-200 bg-blush-50/90 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <BarabellaLogo salonName={salonName} logoUrl={logoUrl} />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-2 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-cocoa-800 transition hover:bg-blush-100 hover:text-blush-600"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/booking"
            className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blush-600 via-blush-500 to-blush-400 px-5 py-2.5 text-sm font-semibold text-white shadow-rose transition hover:opacity-95"
          >
            <Calendar className="h-4 w-4" />
            {fr.hero.cta}
          </Link>
        </nav>

        {/* Mobile Hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/booking"
            className="rounded-full bg-gradient-to-r from-blush-600 to-blush-400 px-3.5 py-1.5 text-xs font-semibold text-white shadow-soft"
          >
            Réserver
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            className="rounded-xl border border-blush-200 bg-white/80 p-2 text-blush-600"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-blush-200 bg-blush-50 px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-1.5">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-cocoa-800 transition hover:bg-blush-100 hover:text-blush-600"
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
