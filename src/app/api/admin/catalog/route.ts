import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [services, shapes, colors, settings] = await Promise.all([
      prisma.service.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.nailShape.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.nailColor.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.salonSettings.findUnique({ where: { id: 1 } }),
    ]);
    return NextResponse.json({
      services,
      shapes,
      colors,
      currency: settings?.currency || "DT",
    });
  } catch (err) {
    console.error("[GET /api/admin/catalog]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

const actionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("color_create"),
    nameFr: z.string().min(1).max(60),
    hexCode: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  }),
  z.object({
    type: z.literal("color_update"),
    id: z.string(),
    nameFr: z.string().min(1).max(60).optional(),
    hexCode: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    active: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("color_delete"),
    id: z.string(),
  }),
  z.object({
    type: z.literal("service_update"),
    id: z.string(),
    nameFr: z.string().min(1).max(80).optional(),
    descriptionFr: z.string().max(200).optional(),
    price: z.coerce.number().min(0).optional(),
    active: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("shape_create"),
    slug: z.string().min(2).max(30),
    nameFr: z.string().min(1).max(60),
  }),
  z.object({
    type: z.literal("shape_update"),
    id: z.string(),
    nameFr: z.string().min(1).max(60).optional(),
    active: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("shape_delete"),
    id: z.string(),
  }),
]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Données invalides.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    switch (data.type) {
      case "color_create": {
        const count = await prisma.nailColor.count();
        const item = await prisma.nailColor.create({
          data: {
            nameFr: data.nameFr.trim(),
            hexCode: data.hexCode.toUpperCase(),
            sortOrder: count + 1,
          },
        });
        return NextResponse.json(item);
      }
      case "color_update": {
        const item = await prisma.nailColor.update({
          where: { id: data.id },
          data: {
            ...(data.nameFr !== undefined && { nameFr: data.nameFr.trim() }),
            ...(data.hexCode !== undefined && {
              hexCode: data.hexCode.toUpperCase(),
            }),
            ...(data.active !== undefined && { active: data.active }),
          },
        });
        return NextResponse.json(item);
      }
      case "color_delete": {
        await prisma.nailColor.delete({ where: { id: data.id } });
        return NextResponse.json({ ok: true });
      }
      case "service_update": {
        const item = await prisma.service.update({
          where: { id: data.id },
          data: {
            ...(data.nameFr !== undefined && { nameFr: data.nameFr.trim() }),
            ...(data.descriptionFr !== undefined && {
              descriptionFr: data.descriptionFr.trim(),
            }),
            ...(data.price !== undefined && { price: data.price }),
            ...(data.active !== undefined && { active: data.active }),
          },
        });
        return NextResponse.json(item);
      }
      case "shape_create": {
        const count = await prisma.nailShape.count();
        const item = await prisma.nailShape.create({
          data: {
            slug: data.slug.trim().toLowerCase().replace(/[^a-z0-9-_]/g, ""),
            nameFr: data.nameFr.trim(),
            sortOrder: count + 1,
          },
        });
        return NextResponse.json(item);
      }
      case "shape_update": {
        const item = await prisma.nailShape.update({
          where: { id: data.id },
          data: {
            ...(data.nameFr !== undefined && { nameFr: data.nameFr.trim() }),
            ...(data.active !== undefined && { active: data.active }),
          },
        });
        return NextResponse.json(item);
      }
      case "shape_delete": {
        await prisma.nailShape.delete({ where: { id: data.id } });
        return NextResponse.json({ ok: true });
      }
    }
  } catch (err) {
    console.error("[POST /api/admin/catalog]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
