import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const promotions = await prisma.promotion.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ promotions });
  } catch (err) {
    console.error("[GET /api/admin/promotions]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

const promoSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(500),
  imageUrl: z.string().optional().default(""),
  discountPercent: z.coerce.number().int().min(0).max(95).default(0),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  active: z.boolean().default(true),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = promoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }
    const data = { ...parsed.data };
    delete data.id;
    const created = await prisma.promotion.create({ data });
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/promotions]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = promoSchema.safeParse(body);
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }
    const { id, ...data } = parsed.data;
    const updated = await prisma.promotion.update({
      where: { id },
      data,
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("[PUT /api/admin/promotions]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID requis." }, { status: 400 });
    }
    await prisma.promotion.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/promotions]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
