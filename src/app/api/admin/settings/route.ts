import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const settingsSchema = z.object({
  salonName: z.string().min(1).max(80),
  tagline: z.string().min(1).max(200),
  logoUrl: z.string().min(1),
  phone: z.string().min(3).max(40),
  whatsappNumber: z.string().min(3).max(40),
  instagramUrl: z.string().max(200).optional().default(""),
  address: z.string().max(200).optional().default(""),
  openingHours: z.string().max(200).optional().default(""),
  currency: z.string().min(1).max(10).default("DT"),
  slotDurationMin: z.coerce.number().int().min(15).max(240).default(60),
});

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Données invalides", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await prisma.salonSettings.upsert({
      where: { id: 1 },
      update: parsed.data,
      create: { id: 1, ...parsed.data },
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[PUT /api/admin/settings]", err);
    return NextResponse.json(
      { error: "Erreur lors de la sauvegarde des paramètres." },
      { status: 500 }
    );
  }
}
