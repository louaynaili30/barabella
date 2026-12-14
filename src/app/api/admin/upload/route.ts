import { NextRequest, NextResponse } from "next/server";
import { uploadImage } from "@/lib/storage";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier fourni." },
        { status: 400 }
      );
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Format non supporté. Utilisez JPG, PNG ou WebP." },
        { status: 400 }
      );
    }

    const maxBytes = 4 * 1024 * 1024; // 4 MB
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: "Image trop volumineuse (max 4 Mo)." },
        { status: 400 }
      );
    }

    const result = await uploadImage(file);
    return NextResponse.json({ url: result.url, provider: result.provider });
  } catch (err) {
    console.error("[POST /api/admin/upload]", err);
    const message =
      err instanceof Error
        ? err.message
        : "Erreur lors de l'envoi de l'image.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
