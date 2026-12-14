// Dictionnaire d'interface en français (structuré pour ajouter AR / EN facilement)
export const fr = {
  brand: "BARABELLA",
  nav: {
    home: "Accueil",
    booking: "Réserver",
    gallery: "Mes réalisations",
    promotions: "Promotions",
    contact: "Contact",
    admin: "Espace Admin",
  },
  hero: {
    cta: "Réserver maintenant",
    secondaryCta: "Voir nos réalisations",
    badge: "Studio Nail Art • Mains & Pieds",
  },
  booking: {
    title: "Réserver votre rendez-vous",
    chooseDate: "Choisissez une date disponible",
    chooseTime: "Choisissez un créneau horaire",
    noSlots: "Aucun créneau disponible pour cette date.",
    yourInfo: "Vos coordonnées",
    fullName: "Nom complet",
    phone: "Numéro WhatsApp",
    note: "Note ou demande particulière (optionnel)",
    summary: "Récapitulatif de votre rendez-vous",
    confirm: "Confirmer le rendez-vous",
    confirmedTitle: "Rendez-vous confirmé !",
    confirmedSubtitle:
      "Merci d'avoir choisi BARABELLA. Votre réservation a bien été enregistrée.",
  },
  gallery: {
    title: "Mes réalisations",
    subtitle: "Découvrez nos dernières créations mains & pieds.",
    all: "Tout",
    hands: "Mains",
    feet: "Pieds",
    empty: "Aucune réalisation publiée pour le moment.",
  },
  promotions: {
    title: "Offres & Promotions",
    subtitle: "Profitez de nos offres exclusives du moment chez BARABELLA.",
    empty: "Aucune promotion active pour le moment.",
    validUntil: "Valable jusqu'au",
  },
  status: {
    NEW: "Nouveau",
    CONFIRMED: "Confirmé",
    CANCELED: "Annulé",
    DONE: "Terminé",
  },
};

export type Dictionary = typeof fr;
