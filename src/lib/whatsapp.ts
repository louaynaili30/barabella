export interface BookingNotificationPayload {
  clientName: string;
  clientPhone: string;
  serviceName: string;
  shapeName: string;
  colorSummary: string;
  date: string;
  time: string;
  price: number;
  currency: string;
}

/**
 * Formate le message WhatsApp de notification propriétaire :
 * "Nouveau RDV chez BARABELLA: [client name], [phone], [service], [shape], [color(s)], [date], [time], [price]"
 */
export function formatOwnerWhatsAppMessage(
  data: BookingNotificationPayload
): string {
  return `Nouveau RDV chez BARABELLA: ${data.clientName}, ${data.clientPhone}, ${data.serviceName}, ${data.shapeName}, ${data.colorSummary}, ${data.date}, ${data.time}, ${data.price} ${data.currency}`;
}

export function formatClientConfirmationMessage(
  data: BookingNotificationPayload
): string {
  return `Bonjour ${data.clientName},\nVotre rendez-vous chez BARABELLA est bien enregistré !\n• Prestation : ${data.serviceName}\n• Forme : ${data.shapeName}\n• Couleur(s) : ${data.colorSummary}\n• Date : ${data.date} à ${data.time}\n• Tarif : ${data.price} ${data.currency}\nÀ très bientôt chez BARABELLA !`;
}

export function buildWaMeUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Envoie une notification WhatsApp gratuite au propriétaire via CallMeBot.
 * Documentation : https://www.callmebot.com/blog/free-api-whatsapp-messages/
 */
async function sendViaCallMeBot(
  text: string,
  fallbackPhone?: string
): Promise<boolean> {
  const phone = process.env.CALLMEBOT_PHONE || fallbackPhone || "";
  const apiKey = process.env.CALLMEBOT_API_KEY || "";
  if (!phone || !apiKey) return false;

  const cleanPhone = phone.replace(/[^\d+]/g, "");
  try {
    const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
      cleanPhone
    )}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    return res.ok;
  } catch (err) {
    console.error("[WhatsApp CallMeBot Error]", err);
    return false;
  }
}

/**
 * Envoie la notification WhatsApp gratuite au propriétaire (via CallMeBot).
 * Le lien wa.me gratuit reste disponible pour le client après confirmation et dans l'Admin.
 * Ne bloque jamais la réservation en cas d'échec réseau.
 */
export async function sendBookingWhatsAppNotifications(
  payload: BookingNotificationPayload,
  ownerFallbackPhone?: string
): Promise<{ ownerSent: boolean; clientSent: boolean }> {
  const provider = (process.env.WHATSAPP_PROVIDER || "none").toLowerCase();
  const ownerMessage = formatOwnerWhatsAppMessage(payload);

  let ownerSent = false;
  if (provider === "callmebot") {
    ownerSent = await sendViaCallMeBot(ownerMessage, ownerFallbackPhone);
  }

  return { ownerSent, clientSent: false };
}
