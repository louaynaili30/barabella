/**
 * Compresse et redimensionne une image côté navigateur avant l'upload
 * afin d'économiser l'espace de stockage gratuit et d'accélérer le chargement mobile.
 */
export async function compressImageFile(
  file: File,
  maxWidth = 1200,
  quality = 0.8
): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      const wasResized = width > maxWidth;
      if (wasResized) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }

          // Si le fichier d'origine n'a pas été redimensionné et est déjà plus petit, on le garde
          if (!wasResized && blob.size >= file.size) {
            resolve(file);
            return;
          }

          const outType = blob.type || "image/webp";
          const ext =
            outType === "image/png"
              ? ".png"
              : outType === "image/jpeg"
              ? ".jpg"
              : ".webp";

          const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
          const compressed = new File([blob], `${baseName}${ext}`, {
            type: outType,
          });
          resolve(compressed);
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Impossible de lire l'image."));
    };

    img.src = objectUrl;
  });
}
