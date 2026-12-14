import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export type StorageProvider = "cloudinary" | "supabase" | "local";

export interface UploadResult {
  url: string;
  provider: StorageProvider;
}

function getExtension(mimeType: string): string {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpg";
}

function generateSafeFilename(mimeType: string): string {
  const ext = getExtension(mimeType);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${Date.now()}-${rand}.${ext}`;
}

export function resolveStorageProvider(): StorageProvider {
  const explicit = (process.env.STORAGE_PROVIDER || "").toLowerCase();
  if (
    explicit === "cloudinary" ||
    explicit === "supabase" ||
    explicit === "local"
  ) {
    return explicit;
  }

  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    return "cloudinary";
  }

  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return "supabase";
  }

  return "local";
}

async function uploadToCloudinary(file: File): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const folder = process.env.CLOUDINARY_FOLDER || "barabella";

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary non configuré (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET requis)."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign)
    .digest("hex");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp);
  formData.append("folder", folder);
  formData.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: "POST", body: formData }
  );

  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(
      data?.error?.message || "Échec de l'envoi vers Cloudinary."
    );
  }

  return data.secure_url as string;
}

async function uploadToSupabase(file: File): Promise<string> {
  const baseUrl = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "barabella";

  if (!baseUrl || !serviceKey) {
    throw new Error(
      "Supabase Storage non configuré (SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY requis)."
    );
  }

  const safeName = generateSafeFilename(file.type);
  const objectPath = `uploads/${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const res = await fetch(
    `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": file.type,
        "x-upsert": "true",
      },
      body: buffer,
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Échec de l'envoi vers Supabase Storage : ${errText}`);
  }

  return `${baseUrl}/storage/v1/object/public/${encodeURIComponent(
    bucket
  )}/${objectPath}`;
}

async function uploadToLocalDisk(file: File): Promise<string> {
  if (process.env.VERCEL === "1") {
    throw new Error(
      "Stockage local indisponible sur Vercel. Configurez Cloudinary (gratuit) ou Supabase Storage (gratuit) dans vos variables d'environnement."
    );
  }

  const safeName = generateSafeFilename(file.type);
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, safeName), buffer);

  return `/uploads/${safeName}`;
}

/**
 * Envoie une image vers le fournisseur de stockage configuré
 * (Cloudinary gratuit, Supabase Storage gratuit, ou disque local en dev).
 */
export async function uploadImage(file: File): Promise<UploadResult> {
  const provider = resolveStorageProvider();

  if (provider === "cloudinary") {
    return { url: await uploadToCloudinary(file), provider };
  }
  if (provider === "supabase") {
    return { url: await uploadToSupabase(file), provider };
  }
  return { url: await uploadToLocalDisk(file), provider };
}
