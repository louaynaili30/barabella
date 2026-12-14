import { ReactNode } from "react";
import { prisma } from "@/lib/prisma";
import { AdminNav } from "./AdminNav";

export async function AdminShell({ children }: { children: ReactNode }) {
  const [settings, newCount] = await Promise.all([
    prisma.salonSettings.findUnique({ where: { id: 1 } }),
    prisma.appointment.count({ where: { status: "NEW" } }),
  ]);

  return (
    <div className="min-h-screen bg-nude-50 pb-20 md:pb-10">
      <AdminNav
        newAppointmentsCount={newCount}
        salonName={settings?.salonName || "BARABELLA"}
        logoUrl={settings?.logoUrl || "/images/barabella-logo.jpg"}
      />
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
