import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const promotions = await prisma.promotion.findMany({
      where: {
        active: true,
        startDate: { lte: today },
        endDate: { gte: today },
      },
      orderBy: { endDate: "asc" },
    });
    return NextResponse.json({ promotions });
  } catch (err) {
    console.error("[GET /api/promotions]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
