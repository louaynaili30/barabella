"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { BarabellaLogo } from "@/components/BarabellaLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur de connexion.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Impossible de contacter le serveur.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blush-100 via-blush-50 to-blush-200/70 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-blush-200 bg-white/95 p-7 shadow-rose backdrop-blur">
        <div className="mb-6 flex flex-col items-center text-center">
          <BarabellaLogo />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3 py-1 text-xs font-medium text-blush-600">
            <Lock className="h-3.5 w-3.5" />
            Espace Administration
          </div>
          <h1 className="mt-3 font-serif text-2xl font-bold text-cocoa-900">
            Connexion Propriétaire
          </h1>
          <p className="mt-1 text-sm text-cocoa-700/80">
            Gérez vos rendez-vous, disponibilités et réalisations BARABELLA.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
              Adresse email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-700/50" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@barabella.tn"
                className="w-full rounded-xl border border-blush-200 bg-nude-50/60 py-2.5 pl-10 pr-4 text-sm text-cocoa-900 outline-none transition focus:border-blush-400 focus:bg-white focus:ring-2 focus:ring-blush-200"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-cocoa-800">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-700/50" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-blush-200 bg-nude-50/60 py-2.5 pl-10 pr-4 text-sm text-cocoa-900 outline-none transition focus:border-blush-400 focus:bg-white focus:ring-2 focus:ring-blush-200"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-blush-600 via-blush-500 to-blush-400 py-3 text-sm font-semibold text-white shadow-rose transition hover:opacity-95 disabled:opacity-60"
          >
            {loading ? "Connexion en cours..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
