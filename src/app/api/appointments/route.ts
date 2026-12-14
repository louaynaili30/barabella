import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAvailableSlotsForDate } from "@/lib/availability";
import { sendBookingWhatsAppNotifications } from "@/lib/whatsapp";
import { sendBookingEmailNotification } from "@/lib/email";

const bookingSchema = z.object({
  clientName: z.string().min(2, "Nom complet requis").max(100),
  clientPhone: z.string().min(6, "Numéro WhatsApp requis").max(30),
  note: z.string().max(400).optional().default(""),
  serviceSlug: z.string().min(1),
  shapeSlug: z.string().min(1),
  colorSummary: z.string().min(1).max(300),
  modelType: z.enum(["gallery", "custom"]).default("custom"),
  galleryItemId: z.string().nullable().optional(),
  modelTitle: z.string().max(200).optional().default(""),
  designJson: z.string().optional().default("{}"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horaire invalide"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Veuillez vérifier les informations saisies.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const [service, shape, settings] = await Promise.all([
      prisma.service.findUnique({ where: { slug: data.serviceSlug } }),
      prisma.nailShape.findUnique({ where: { slug: data.shapeSlug } }),
      prisma.salonSettings.findUnique({ where: { id: 1 } }),
    ]);

    if (!service || !service.active) {
      return NextResponse.json(
        { error: "Prestation introuvable ou inactive." },
        { status: 400 }
      );
    }
    if (!shape || !shape.active) {
      return NextResponse.json(
        { error: "Forme d'ongle introuvable ou inactive." },
        { status: 400 }
      );
    }

    const availableSlots = await getAvailableSlotsForDate(data.date);
    if (!availableSlots.includes(data.time)) {
      return NextResponse.json(
        {
          error:
            "Ce créneau n'est plus disponible. Veuillez en choisir un autre.",
        },
        { status: 409 }
      );
    }

    let resolvedModelTitle = data.modelTitle.trim();
    if (data.modelType === "gallery" && data.galleryItemId) {
      const item = await prisma.galleryItem.findUnique({
        where: { id: data.galleryItemId },
        select: { title: true },
      });
      if (item) resolvedModelTitle = item.title;
    }

    const appointment = await prisma.$transaction(async (tx) => {
      const existing = await tx.appointment.findFirst({
        where: {
          date: data.date,
          time: data.time,
          status: { not: "CANCELED" },
        },
      });

      if (existing) {
        throw new Error("SLOT_TAKEN");
      }

      return tx.appointment.create({
        data: {
          clientName: data.clientName.trim(),
          clientPhone: data.clientPhone.trim(),
          note: data.note.trim(),
          serviceSlug: service.slug,
          serviceName: service.nameFr,
          shapeSlug: shape.slug,
          shapeName: shape.nameFr,
          designJson: data.designJson || "{}",
          colorSummary: data.colorSummary,
          modelType: data.modelType,
          galleryItemId: data.galleryItemId || null,
          modelTitle: resolvedModelTitle,
          date: data.date,
          time: data.time,
          price: service.price,
          status: "NEW",
        },
      });
    });

    const currency = settings?.currency || "DT";
    const colorAndModel = resolvedModelTitle
      ? `${appointment.colorSummary} (Modèle: ${resolvedModelTitle})`
      : appointment.colorSummary;

    const notificationPayload = {
      clientName: appointment.clientName,
      clientPhone: appointment.clientPhone,
      serviceName: appointment.serviceName,
      shapeName: appointment.shapeName,
      colorSummary: colorAndModel,
      date: appointment.date,
      time: appointment.time,
      price: appointment.price,
      currency,
    };

    const [whatsappStatus, emailSent] = await Promise.all([
      sendBookingWhatsAppNotifications(
        notificationPayload,
        settings?.whatsappNumber
      ),
      sendBookingEmailNotification(notificationPayload, appointment.note),
    ]);

    return NextResponse.json(
      {
        appointment,
        currency,
        whatsappStatus,
        emailSent,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "SLOT_TAKEN") {
      return NextResponse.json(
        {
          error:
            "Ce créneau vient d'être réservé à l'instant. Veuillez en choisir un autre.",
        },
        { status: 409 }
      );
    }
    console.error("[POST /api/appointments]", err);
    return NextResponse.json(
      { error: "Erreur lors de la création du rendez-vous." },
      { status: 500 }
    );
  }
}
