import { NextRequest, NextResponse } from "next/server";
import { getUpcomingAvailability } from "@/lib/availability";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const daysParam = Number(request.nextUrl.searchParams.get("days") || 45);
    const days = Math.min(Math.max(daysParam, 7), 90);
    const availableDays = await getUpcomingAvailability(days);
    return NextResponse.json({ days: availableDays });
  } catch (err) {
    console.error("[GET /api/availability]", err);
    return NextResponse.json(
      { error: "Erreur lors du chargement des disponibilités." },
      { status: 500 }
    );
  }
}
