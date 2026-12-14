import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  authorName: z.string().min(2, "Votre nom est requis").max(60),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  comment: z.string().min(2, "Votre avis est requis").max(400),
});

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Veuillez remplir votre nom et votre avis." },
        { status: 400 }
      );
    }

    const item = await prisma.galleryItem.findUnique({
      where: { id: params.id },
      select: { id: true },
    });
    if (!item) {
      return NextResponse.json(
        { error: "Réalisation introuvable." },
        { status: 404 }
      );
    }

    const review = await prisma.galleryReview.create({
      data: {
        galleryItemId: params.id,
        authorName: parsed.data.authorName.trim(),
        rating: parsed.data.rating,
        comment: parsed.data.comment.trim(),
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (err) {
    console.error("[POST /api/gallery/[id]/reviews]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
