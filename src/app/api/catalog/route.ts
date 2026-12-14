import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [services, shapes, colors, settings] = await Promise.all([
      prisma.service.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.nailShape.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.nailColor.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.salonSettings.findUnique({ where: { id: 1 } }),
    ]);

    return NextResponse.json({
      services,
      shapes,
      colors,
      currency: settings?.currency || "DT",
    });
  } catch (err) {
    console.error("[GET /api/catalog]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement du catalogue." },
      { status: 500 }
    );
  }
}
