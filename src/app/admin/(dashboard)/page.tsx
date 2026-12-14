"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCheck,
  MessageCircle,
  Trash2,
  X,
  Calendar,
} from "lucide-react";
import { buildWaMeUrl } from "@/lib/whatsapp";

interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  note: string;
  serviceSlug: string;
  serviceName: string;
  shapeSlug: string;
  shapeName: string;
  designJson: string;
  colorSummary: string;
  modelType: string;
  galleryItemId?: string | null;
  modelTitle: string;
  date: string;
  time: string;
  price: number;
  status: "NEW" | "CONFIRMED" | "CANCELED" | "DONE";
}

const STATUS_LABELS: Record<
  Appointment["status"],
  { label: string; badge: string }
> = {
  NEW: {
    label: "Nouveau",
    badge: "bg-blush-100 text-blush-600 border-blush-200",
  },
  CONFIRMED: {
    label: "Confirmé",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  DONE: {
    label: "Terminé",
    badge: "bg-gold-300/30 text-gold-600 border-gold-300",
  },
  CANCELED: {
    label: "Annulé",
    badge: "bg-gray-100 text-gray-500 border-gray-200",
  },
};

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [currency, setCurrency] = useState("DT");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(true);

  async function fetchAppointments() {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (dateFilter) params.set("date", dateFilter);

    try {
      const res = await fetch(`/api/admin/appointments?${params.toString()}`);
      const data = await res.json();
      setAppointments(data.appointments || []);
      if (data.currency) setCurrency(data.currency);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter, dateFilter]);

  async function updateStatus(id: string, status: Appointment["status"]) {
    await fetch("/api/admin/appointments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    fetchAppointments();
  }

  async function deleteAppointment(id: string) {
    if (!confirm("Supprimer définitivement ce rendez-vous ?")) return;
    await fetch(`/api/admin/appointments?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    fetchAppointments();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-2xl font-bold text-cocoa-900">
            Rendez-vous BARABELLA
          </h1>
          <p className="text-sm text-cocoa-700/80">
            Consultez les réservations, visualisez les designs et contactez vos
            clientes sur WhatsApp.
          </p>
        </div>

        {/* Filtres */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-cocoa-900 outline-none"
          >
            <option value="ALL">Tous les statuts</option>
            <option value="NEW">Nouveaux</option>
            <option value="CONFIRMED">Confirmés</option>
            <option value="DONE">Terminés</option>
            <option value="CANCELED">Annulés</option>
          </select>

          <div className="relative">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm text-cocoa-900 outline-none"
            />
          </div>
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter("")}
              className="text-xs font-semibold text-blush-600 hover:underline"
            >
              Effacer date
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-cocoa-700">
          Chargement des rendez-vous...
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-3xl border border-blush-200 bg-white p-10 text-center text-sm text-cocoa-700/80 shadow-soft">
          Aucun rendez-vous trouvé pour ces critères.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {appointments.map((appt) => {
            const st = STATUS_LABELS[appt.status];
            const waText = `Bonjour ${appt.clientName} ✨ C'est BARABELLA. Nous confirmons votre rendez-vous du ${appt.date} à ${appt.time} (${appt.serviceName}). À très vite !`;
            const waUrl = buildWaMeUrl(appt.clientPhone, waText);

            return (
              <div
                key={appt.id}
                className="flex flex-col justify-between rounded-3xl border border-blush-200 bg-white p-5 shadow-soft"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-serif text-xl font-bold text-cocoa-900">
                        {appt.clientName}
                      </h2>
                      <p className="text-xs font-medium text-cocoa-700/75">
                        {appt.clientPhone}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${st.badge}`}
                    >
                      {st.label}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-blush-600">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-blush-50 px-2.5 py-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {appt.date} à {appt.time}
                    </span>
                    <span className="rounded-lg bg-gold-300/25 px-2.5 py-1 text-gold-600">
                      {appt.price} {currency}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-cocoa-800">
                    <p>
                      <strong>Prestation :</strong> {appt.serviceName} •{" "}
                      <strong>Forme :</strong> {appt.shapeName}
                    </p>
                    <p>
                      <strong>Couleur(s) :</strong> {appt.colorSummary}
                    </p>
                    <p>
                      <strong>Modèle :</strong>{" "}
                      <span className="inline-block rounded-md bg-blush-50 px-1.5 py-0.5 font-medium text-blush-600">
                        {appt.modelType === "gallery"
                          ? "Galerie"
                          : "Personnalisé"}
                      </span>
                      {appt.modelTitle ? ` — ${appt.modelTitle}` : ""}
                    </p>
                    {appt.note && (
                      <p className="rounded-xl bg-nude-50 p-2 italic text-cocoa-700">
                        « {appt.note} »
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-blush-100 pt-3">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>

                  {appt.status === "NEW" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(appt.id, "CONFIRMED")}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Confirmer
                    </button>
                  )}

                  {(appt.status === "NEW" || appt.status === "CONFIRMED") && (
                    <button
                      type="button"
                      onClick={() => updateStatus(appt.id, "DONE")}
                      className="inline-flex items-center gap-1 rounded-xl bg-gold-500 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-gold-600"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Terminé
                    </button>
                  )}

                  {appt.status !== "CANCELED" && appt.status !== "DONE" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(appt.id, "CANCELED")}
                      className="inline-flex items-center gap-1 rounded-xl bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200"
                    >
                      <X className="h-3.5 w-3.5" />
                      Annuler
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteAppointment(appt.id)}
                    title="Supprimer"
                    className="ml-auto rounded-xl p-1.5 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
