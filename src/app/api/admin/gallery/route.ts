import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  title: z.string().min(1).max(120),
  category: z.enum(["hands", "feet"]),
  imageUrl: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }
    const item = await prisma.galleryItem.create({
      data: {
        title: parsed.data.title.trim(),
        category: parsed.data.category,
        imageUrl: parsed.data.imageUrl,
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/gallery]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID requis." }, { status: 400 });
    }
    await prisma.galleryItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/gallery]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
