import Link from "next/link";

interface BarabellaLogoProps {
  salonName?: string;
  logoUrl?: string;
  href?: string;
  compact?: boolean;
}

export function BarabellaLogo({
  salonName = "BARABELLA",
  logoUrl = "/images/barabella-logo.jpg",
  href = "/",
  compact = false,
}: BarabellaLogoProps) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 focus:outline-none"
    >
      {/* Photo / Emblem du studio encadré rose & or */}
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-blush-400 bg-blush-100 ring-2 ring-blush-200/70 shadow-soft transition-transform duration-300 group-hover:scale-105">
        <img
          src={logoUrl || "/images/barabella-logo.jpg"}
          alt={salonName}
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Logo typographique BARABELLA rose & or */}
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span className="font-serif text-xl font-bold tracking-wider rose-gradient-text sm:text-2xl">
            {salonName}
          </span>
          {/* Petite icône flacon vernis à ongles */}
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0 text-blush-500"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path
              d="M9 3h6v4H9z"
              className="fill-gold-300/70 stroke-gold-500"
            />
            <rect
              x="7"
              y="7"
              width="10"
              height="13"
              rx="3.5"
              className="fill-blush-200 stroke-blush-500"
            />
          </svg>
        </div>
        {!compact && (
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-blush-600/80">
            Nail Studio
          </span>
        )}
      </div>
    </Link>
  );
}
