import nodemailer from "nodemailer";
import {
  BookingNotificationPayload,
  buildWaMeUrl,
  formatOwnerWhatsAppMessage,
} from "@/lib/whatsapp";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Envoie une notification e-mail au propriétaire via SMTP (ex. Gmail gratuit avec mot de passe d'application).
 * Ne bloque jamais la réservation en cas d'échec réseau ou de configuration incomplète.
 */
export async function sendBookingEmailNotification(
  payload: BookingNotificationPayload,
  note?: string
): Promise<boolean> {
  const provider = (process.env.EMAIL_PROVIDER || "none").toLowerCase();
  if (provider !== "smtp") return false;

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.NOTIFICATION_EMAIL || user;

  if (!host || !user || !pass || !to) {
    console.warn(
      "[Email SMTP] Variables manquantes (SMTP_HOST, SMTP_USER, SMTP_PASS, NOTIFICATION_EMAIL)."
    );
    return false;
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
  const from = process.env.SMTP_FROM || `BARABELLA <${user}>`;

  const textSummary = formatOwnerWhatsAppMessage(payload);
  const clientWaUrl = buildWaMeUrl(
    payload.clientPhone,
    `Bonjour ${payload.clientName}, c'est BARABELLA. Nous confirmons votre rendez-vous du ${payload.date} à ${payload.time} (${payload.serviceName}). À très vite !`
  );

  const plainText = [
    textSummary,
    note ? `Note cliente : ${note}` : "",
    `Contacter sur WhatsApp : ${clientWaUrl}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; background: #fff2f5; padding: 24px; border-radius: 18px; border: 1px solid #fac6d5; color: #28171b;">
      <h2 style="margin: 0 0 8px; color: #bd355e; font-size: 22px;">Nouveau rendez-vous BARABELLA</h2>
      <p style="margin: 0 0 16px; font-size: 14px; color: #5e4348;">${escapeHtml(textSummary)}</p>
      <table style="width: 100%; border-collapse: collapse; background: #ffffff; border-radius: 12px; overflow: hidden; font-size: 14px;">
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; color: #5e4348;">Cliente</td><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; font-weight: bold;">${escapeHtml(payload.clientName)}</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; color: #5e4348;">Téléphone</td><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; font-weight: bold;">${escapeHtml(payload.clientPhone)}</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; color: #5e4348;">Prestation</td><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; font-weight: bold;">${escapeHtml(payload.serviceName)}</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; color: #5e4348;">Forme</td><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; font-weight: bold;">${escapeHtml(payload.shapeName)}</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; color: #5e4348;">Couleur(s) &amp; Modèle</td><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; font-weight: bold;">${escapeHtml(payload.colorSummary)}</td></tr>
        <tr><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; color: #5e4348;">Date &amp; Heure</td><td style="padding: 10px 14px; border-bottom: 1px solid #fde2e9; font-weight: bold; color: #bd355e;">${escapeHtml(payload.date)} à ${escapeHtml(payload.time)}</td></tr>
        <tr><td style="padding: 10px 14px; color: #5e4348;">Tarif</td><td style="padding: 10px 14px; font-weight: bold;">${payload.price} ${escapeHtml(payload.currency)}</td></tr>
      </table>
      ${
        note
          ? `<p style="margin: 14px 0 0; padding: 10px 14px; background: #ffffff; border-radius: 10px; font-size: 13px;"><strong>Note :</strong> ${escapeHtml(note)}</p>`
          : ""
      }
      <div style="margin-top: 18px; text-align: center;">
        <a href="${clientWaUrl}" style="display: inline-block; background: #16a34a; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 14px; padding: 11px 22px; border-radius: 999px;">Répondre sur WhatsApp</a>
      </div>
    </div>
  `;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to,
      subject: `Nouveau RDV BARABELLA — ${payload.clientName} (${payload.date} à ${payload.time})`,
      text: plainText,
      html,
    });

    return true;
  } catch (err) {
    console.error("[Email SMTP Error]", err);
    return false;
  }
}
