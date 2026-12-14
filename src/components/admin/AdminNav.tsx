"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarCheck,
  Clock,
  Image as ImageIcon,
  LogOut,
  Palette,
  Percent,
  Settings,
  ExternalLink,
} from "lucide-react";
import { BarabellaLogo } from "@/components/BarabellaLogo";

interface AdminNavProps {
  newAppointmentsCount?: number;
  salonName?: string;
  logoUrl?: string;
}

const navItems = [
  { href: "/admin", label: "RDV", icon: CalendarCheck, badgeKey: "new" },
  { href: "/admin/availability", label: "Horaires", icon: Clock },
  { href: "/admin/gallery", label: "Galerie", icon: ImageIcon },
  { href: "/admin/catalog", label: "Couleurs", icon: Palette },
  { href: "/admin/promotions", label: "Promos", icon: Percent },
  { href: "/admin/settings", label: "Paramètres", icon: Settings },
];

export function AdminNav({
  newAppointmentsCount = 0,
  salonName = "BARABELLA",
  logoUrl = "/images/barabella-logo.jpg",
}: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-blush-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <BarabellaLogo
              salonName={salonName}
              logoUrl={logoUrl}
              href="/admin"
              compact
            />
            <span className="hidden rounded-full bg-blush-100 px-2.5 py-0.5 text-xs font-semibold text-blush-600 sm:inline-block">
              Admin
            </span>
          </div>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-blush-100 text-blush-600"
                      : "text-cocoa-700 hover:bg-nude-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                  {item.badgeKey === "new" && newAppointmentsCount > 0 && (
                    <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blush-500 px-1.5 text-[11px] font-bold text-white">
                      {newAppointmentsCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-xl border border-blush-200 px-2.5 py-1.5 text-xs font-medium text-cocoa-700 transition hover:bg-blush-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Voir le site</span>
            </Link>
            <button
              onClick={handleLogout}
              title="Se déconnecter"
              className="inline-flex items-center gap-1 rounded-xl bg-nude-100 px-2.5 py-1.5 text-xs font-medium text-cocoa-800 transition hover:bg-blush-100 hover:text-blush-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-6 border-t border-blush-200 bg-white/95 pb-safe backdrop-blur md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center py-2 text-[10px] font-medium transition ${
                isActive ? "text-blush-600" : "text-cocoa-700/75"
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.badgeKey === "new" && newAppointmentsCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-blush-500 px-1 text-[9px] font-bold text-white">
                    {newAppointmentsCount}
                  </span>
                )}
              </div>
              <span className="mt-0.5 truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
