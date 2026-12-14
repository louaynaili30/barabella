import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const status = request.nextUrl.searchParams.get("status");
    const date = request.nextUrl.searchParams.get("date");

    const where: Record<string, string> = {};
    if (status && status !== "ALL") where.status = status;
    if (date) where.date = date;

    const [appointments, settings] = await Promise.all([
      prisma.appointment.findMany({
        where,
        orderBy: [{ date: "desc" }, { time: "asc" }],
      }),
      prisma.salonSettings.findUnique({ where: { id: 1 } }),
    ]);

    return NextResponse.json({
      appointments,
      currency: settings?.currency || "DT",
    });
  } catch (err) {
    console.error("[GET /api/admin/appointments]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

const patchSchema = z.object({
  id: z.string(),
  status: z.enum(["NEW", "CONFIRMED", "CANCELED", "DONE"]),
});

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const updated = await prisma.appointment.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[PATCH /api/admin/appointments]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID requis." }, { status: 400 });
    }
    await prisma.appointment.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/appointments]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
