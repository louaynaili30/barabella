import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [weekly, overrides] = await Promise.all([
      prisma.weeklyAvailability.findMany({ orderBy: { dayOfWeek: "asc" } }),
      prisma.dateOverride.findMany({ orderBy: { date: "asc" } }),
    ]);

    return NextResponse.json({
      weekly: weekly.map((w) => ({
        ...w,
        timeSlots: JSON.parse(w.timeSlots || "[]") as string[],
      })),
      overrides: overrides.map((o) => ({
        ...o,
        customSlots: o.customSlots
          ? (JSON.parse(o.customSlots) as string[])
          : null,
      })),
    });
  } catch (err) {
    console.error("[GET /api/admin/availability]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

const weeklyUpdateSchema = z.object({
  type: z.literal("weekly"),
  dayOfWeek: z.number().int().min(0).max(6),
  isOpen: z.boolean(),
  timeSlots: z.array(z.string().regex(/^\d{2}:\d{2}$/)),
});

const overrideSchema = z.object({
  type: z.literal("override"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isBlocked: z.boolean(),
  reason: z.string().max(150).optional().default(""),
  customSlots: z.array(z.string().regex(/^\d{2}:\d{2}$/)).nullable().optional(),
});

const deleteOverrideSchema = z.object({
  type: z.literal("delete_override"),
  id: z.string(),
});

const bodySchema = z.discriminatedUnion("type", [
  weeklyUpdateSchema,
  overrideSchema,
  deleteOverrideSchema,
]);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Données invalides", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (data.type === "weekly") {
      const sorted = Array.from(new Set(data.timeSlots)).sort();
      const updated = await prisma.weeklyAvailability.upsert({
        where: { dayOfWeek: data.dayOfWeek },
        update: { isOpen: data.isOpen, timeSlots: JSON.stringify(sorted) },
        create: {
          dayOfWeek: data.dayOfWeek,
          isOpen: data.isOpen,
          timeSlots: JSON.stringify(sorted),
        },
      });
      return NextResponse.json(updated);
    }

    if (data.type === "override") {
      const sortedCustom = data.customSlots
        ? JSON.stringify(Array.from(new Set(data.customSlots)).sort())
        : null;
      const updated = await prisma.dateOverride.upsert({
        where: { date: data.date },
        update: {
          isBlocked: data.isBlocked,
          reason: data.reason,
          customSlots: data.isBlocked ? null : sortedCustom,
        },
        create: {
          date: data.date,
          isBlocked: data.isBlocked,
          reason: data.reason,
          customSlots: data.isBlocked ? null : sortedCustom,
        },
      });
      return NextResponse.json(updated);
    }

    await prisma.dateOverride.delete({ where: { id: data.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/admin/availability]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
