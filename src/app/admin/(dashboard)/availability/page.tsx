"use client";

import { useEffect, useState } from "react";
import { CalendarOff, Clock, Plus, Trash2 } from "lucide-react";

interface WeeklyDay {
  dayOfWeek: number;
  isOpen: boolean;
  timeSlots: string[];
}

interface DateOverride {
  id: string;
  date: string;
  isBlocked: boolean;
  reason: string;
  customSlots: string[] | null;
}

const DAY_NAMES = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];

export default function AdminAvailabilityPage() {
  const [weekly, setWeekly] = useState<WeeklyDay[]>([]);
  const [overrides, setOverrides] = useState<DateOverride[]>([]);
  const [newSlotByDay, setNewSlotByDay] = useState<Record<number, string>>({});
  const [blockDate, setBlockDate] = useState("");
  const [blockReason, setBlockReason] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/availability");
      const data = await res.json();
      setWeekly(data.weekly || []);
      setOverrides(data.overrides || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveDay(day: WeeklyDay) {
    await fetch("/api/admin/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "weekly",
        dayOfWeek: day.dayOfWeek,
        isOpen: day.isOpen,
        timeSlots: day.timeSlots,
      }),
    });
    load();
  }

  function addSlot(day: WeeklyDay) {
    const val = newSlotByDay[day.dayOfWeek];
    if (!val || !/^\d{2}:\d{2}$/.test(val)) return;
    if (day.timeSlots.includes(val)) return;
    const updated = {
      ...day,
      isOpen: true,
      timeSlots: [...day.timeSlots, val].sort(),
    };
    setNewSlotByDay((prev) => ({ ...prev, [day.dayOfWeek]: "" }));
    saveDay(updated);
  }

  function removeSlot(day: WeeklyDay, slot: string) {
    const updated = {
      ...day,
      timeSlots: day.timeSlots.filter((s) => s !== slot),
    };
    saveDay(updated);
  }

  async function handleBlockDate(e: React.FormEvent) {
    e.preventDefault();
    if (!blockDate) return;
    await fetch("/api/admin/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "override",
        date: blockDate,
        isBlocked: true,
        reason: blockReason || "Congé / Fermeture exceptionnelle",
      }),
    });
    setBlockDate("");
    setBlockReason("");
    load();
  }

  async function removeOverride(id: string) {
    await fetch("/api/admin/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "delete_override", id }),
    });
    load();
  }

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-cocoa-700">
        Chargement des disponibilités...
      </div>
    );
  }

  // Trier Lundi -> Dimanche
  const orderedDays = [1, 2, 3, 4, 5, 6, 0]
    .map((d) => weekly.find((w) => w.dayOfWeek === d))
    .filter(Boolean) as WeeklyDay[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-cocoa-900">
          Gestion des disponibilités
        </h1>
        <p className="text-sm text-cocoa-700/80">
          Définissez vos créneaux hebdomadaires récurrents et bloquez vos jours
          de congé.
        </p>
      </div>

      {/* Planning hebdomadaire */}
      <div className="rounded-3xl border border-blush-200 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold text-cocoa-900">
          <Clock className="h-5 w-5 text-blush-500" />
          Horaires hebdomadaires
        </h2>

        <div className="space-y-4">
          {orderedDays.map((day) => (
            <div
              key={day.dayOfWeek}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-blush-100 bg-nude-50/50 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={day.isOpen}
                  onChange={(e) =>
                    saveDay({ ...day, isOpen: e.target.checked })
                  }
                  className="h-4 w-4 accent-blush-500"
                />
                <span className="w-24 font-semibold text-cocoa-900">
                  {DAY_NAMES[day.dayOfWeek]}
                </span>
                {!day.isOpen && (
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-500">
                    Fermé
                  </span>
                )}
              </div>

              {day.isOpen && (
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  {day.timeSlots.map((slot) => (
                    <span
                      key={slot}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blush-200 bg-white px-2.5 py-1 text-xs font-semibold text-cocoa-800"
                    >
                      {slot}
                      <button
                        type="button"
                        onClick={() => removeSlot(day, slot)}
                        className="text-red-400 hover:text-red-600"
                        title="Retirer"
                      >
                        ×
                      </button>
                    </span>
                  ))}

                  <div className="flex items-center gap-1">
                    <input
                      type="time"
                      value={newSlotByDay[day.dayOfWeek] || ""}
                      onChange={(e) =>
                        setNewSlotByDay((prev) => ({
                          ...prev,
                          [day.dayOfWeek]: e.target.value,
                        }))
                      }
                      className="rounded-xl border border-blush-200 bg-white px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => addSlot(day)}
                      className="inline-flex items-center gap-1 rounded-xl bg-blush-500 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blush-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Ajouter
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Jours bloqués / Vacances */}
      <div className="rounded-3xl border border-blush-200 bg-white p-5 shadow-soft sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-bold text-cocoa-900">
          <CalendarOff className="h-5 w-5 text-gold-500" />
          Bloquer un jour (Congés / Indisponibilité)
        </h2>

        <form
          onSubmit={handleBlockDate}
          className="mb-5 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="date"
            required
            value={blockDate}
            onChange={(e) => setBlockDate(e.target.value)}
            className="rounded-xl border border-blush-200 px-3.5 py-2 text-sm outline-none focus:border-blush-400"
          />
          <input
            type="text"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            placeholder="Motif (ex: Congé, Férié...)"
            className="flex-1 rounded-xl border border-blush-200 px-3.5 py-2 text-sm outline-none focus:border-blush-400"
          />
          <button
            type="submit"
            className="rounded-xl bg-cocoa-900 px-5 py-2 text-sm font-semibold text-white hover:bg-cocoa-800"
          >
            Bloquer la journée
          </button>
        </form>

        {overrides.length === 0 ? (
          <p className="text-xs text-cocoa-700/70">
            Aucun jour bloqué pour le moment.
          </p>
        ) : (
          <div className="space-y-2">
            {overrides.map((ov) => (
              <div
                key={ov.id}
                className="flex items-center justify-between rounded-xl border border-blush-100 bg-nude-50 px-4 py-2.5 text-sm"
              >
                <div>
                  <strong className="text-cocoa-900">{ov.date}</strong> —{" "}
                  <span className="text-cocoa-700">{ov.reason}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeOverride(ov.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
