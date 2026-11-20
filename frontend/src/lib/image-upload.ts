const MAX_DIMENSION = 1200;
const JPEG_QUALITY = 0.82;

/**
 * Mengompresi gambar di browser menggunakan Canvas sebelum dikirim ke backend Go,
 * agar foto HP besar (5-8 MB) mengecil menjadi ~120-250 KB.
 */
export async function compressImageFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File harus berupa gambar (JPEG, PNG, atau WebP).");
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca file gambar."));
      el.src = bitmapUrl;
    });

    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height, 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", JPEG_QUALITY)
    );
    if (!blob) return file;

    const cleanBase = file.name.replace(/\.[^.]+$/, "") || "foto";
    return new File([blob], `${cleanBase}.jpg`, { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function uploadCompressedImage(file: File): Promise<{ url: string; size: number }> {
  const compressed = await compressImageFile(file);
  if (compressed.size > 2 * 1024 * 1024) {
    throw new Error("Ukuran gambar setelah kompresi masih di atas 2 MB. Gunakan foto lebih kecil.");
  }

  const formData = new FormData();
  formData.append("file", compressed);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const payload = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    data?: { url: string; size: number };
    error?: { message?: string };
    message?: string;
  };

  if (!res.ok || payload.success === false || !payload.data?.url) {
    throw new Error(
      payload.error?.message || payload.message || "Gagal mengunggah gambar ke server."
    );
  }

  return payload.data;
}
