import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const likeSchema = z.object({
  action: z.enum(["like", "unlike"]).default("like"),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json().catch(() => ({}));
    const parsed = likeSchema.safeParse(body);
    const action = parsed.success ? parsed.data.action : "like";

    const existing = await prisma.galleryItem.findUnique({
      where: { id: params.id },
      select: { id: true, likesCount: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Réalisation introuvable." },
        { status: 404 }
      );
    }

    const nextCount =
      action === "unlike"
        ? Math.max(0, existing.likesCount - 1)
        : existing.likesCount + 1;

    const updated = await prisma.galleryItem.update({
      where: { id: params.id },
      data: { likesCount: nextCount },
      select: { id: true, likesCount: true },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[POST /api/gallery/[id]/like]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
