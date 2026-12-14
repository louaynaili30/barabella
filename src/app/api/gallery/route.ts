import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const category = request.nextUrl.searchParams.get("category");
    const where =
      category && (category === "hands" || category === "feet")
        ? { category }
        : {};

    const items = await prisma.galleryItem.findMany({
      where,
      include: {
        reviews: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error("[GET /api/gallery]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
