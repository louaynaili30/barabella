import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let settings = await prisma.salonSettings.findUnique({ where: { id: 1 } });
    if (!settings) {
      settings = await prisma.salonSettings.create({
        data: { id: 1 },
      });
    }
    return NextResponse.json(settings);
  } catch (err) {
    console.error("[GET /api/settings]", err);
    return NextResponse.json(
      { error: "Impossible de charger les paramètres." },
      { status: 500 }
    );
  }
}
