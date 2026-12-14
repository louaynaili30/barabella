import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 1. Admin par défaut
  const passwordHash = await bcrypt.hash("Barabella2026!", 10);
  await prisma.adminUser.upsert({
    where: { email: "admin@barabella.tn" },
    update: {},
    create: {
      email: "admin@barabella.tn",
      passwordHash,
      name: "Propriétaire BARABELLA",
    },
  });

  // 2. Paramètres du salon
  await prisma.salonSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      salonName: "BARABELLA",
      tagline: "BARABELLA, Votre beauté commence au bout des doigts",
      logoUrl: "/images/barabella-logo.jpg",
      phone: "+216 20 000 000",
      whatsappNumber: "21620000000",
      instagramUrl: "https://instagram.com/barabella.studio",
      address: "Les Berges du Lac, Tunis",
      openingHours: "Lundi - Samedi : 09h30 - 19h00",
      currency: "DT",
      slotDurationMin: 60,
    },
  });

  // 3. Prestations (Mains, Pieds, Mains & Pieds)
  const services = [
    {
      slug: "hands",
      nameFr: "Mains uniquement",
      descriptionFr: "Pose complète, mise en forme & vernis semi-permanent mains",
      price: 45,
      sortOrder: 1,
    },
    {
      slug: "feet",
      nameFr: "Pieds uniquement",
      descriptionFr: "Beauté des pieds, soin & vernis semi-permanent pieds",
      price: 50,
      sortOrder: 2,
    },
    {
      slug: "both",
      nameFr: "Mains & Pieds",
      descriptionFr: "Formule complète mains et pieds assortis",
      price: 85,
      sortOrder: 3,
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: s,
    });
  }

  // 4. Formes d'ongles
  const shapes = [
    { slug: "square", nameFr: "Carré", sortOrder: 1 },
    { slug: "almond", nameFr: "Demi-cercle / Amande", sortOrder: 2 },
  ];

  for (const sh of shapes) {
    await prisma.nailShape.upsert({
      where: { slug: sh.slug },
      update: {},
      create: sh,
    });
  }

  // 5. Palette de couleurs par défaut
  const existingColors = await prisma.nailColor.count();
  if (existingColors === 0) {
    const colors = [
      { nameFr: "Rose Poudré", hexCode: "#F4C2C2", sortOrder: 1 },
      { nameFr: "Nude Rosé", hexCode: "#E6B8AF", sortOrder: 2 },
      { nameFr: "Blanc Nacré", hexCode: "#FAF5F0", sortOrder: 3 },
      { nameFr: "Rose Gold", hexCode: "#D49B8C", sortOrder: 4 },
      { nameFr: "Corail Doux", hexCode: "#F28B82", sortOrder: 5 },
      { nameFr: "Rouge Passion", hexCode: "#C62828", sortOrder: 6 },
      { nameFr: "Bordeaux Chic", hexCode: "#6D1B2D", sortOrder: 7 },
      { nameFr: "Lavande Pastel", hexCode: "#D7BDE2", sortOrder: 8 },
      { nameFr: "Mocha Nude", hexCode: "#A67B6B", sortOrder: 9 },
      { nameFr: "Noir Glossy", hexCode: "#1F1B1D", sortOrder: 10 },
    ];
    await prisma.nailColor.createMany({ data: colors });
  }

  // 6. Disponibilités hebdomadaires (0=Dimanche .. 6=Samedi)
  const defaultSlots = JSON.stringify([
    "10:00",
    "11:30",
    "14:00",
    "15:30",
    "17:00",
  ]);
  for (let day = 0; day <= 6; day++) {
    await prisma.weeklyAvailability.upsert({
      where: { dayOfWeek: day },
      update: {},
      create: {
        dayOfWeek: day,
        isOpen: day !== 0, // Fermé le dimanche par défaut
        timeSlots: day !== 0 ? defaultSlots : "[]",
      },
    });
  }

  // 7. Promotion d'exemple active
  const existingPromos = await prisma.promotion.count();
  if (existingPromos === 0) {
    const today = new Date();
    const nextMonth = new Date();
    nextMonth.setDate(today.getDate() + 30);

    await prisma.promotion.create({
      data: {
        title: "Offre Douceur Mains & Pieds",
        description:
          "Profitez de -15% sur la formule complète Mains & Pieds avec votre design personnalisé chez BARABELLA.",
        imageUrl: "/images/barabella-studio.jpg",
        discountPercent: 15,
        startDate: today.toISOString().slice(0, 10),
        endDate: nextMonth.toISOString().slice(0, 10),
        active: true,
      },
    });
  }

  // 8. Galerie d'exemple
  const existingGallery = await prisma.galleryItem.count();
  if (existingGallery === 0) {
    await prisma.galleryItem.createMany({
      data: [
        {
          title: "Studio BARABELLA — Pose Rose Poudré",
          category: "hands",
          imageUrl: "/images/barabella-studio.jpg",
        },
        {
          title: "Signature Nude & Or",
          category: "hands",
          imageUrl: "/images/barabella-logo.jpg",
        },
      ],
    });
  }

  console.log("Seed BARABELLA terminé avec succès !");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
