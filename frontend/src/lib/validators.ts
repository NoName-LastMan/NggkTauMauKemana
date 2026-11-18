import { z } from "zod";

/** Safe external contact link validator (NFR-01 XSS protection: forbid javascript:/data: URIs). */
export function sanitizeContactHref(rawContact: string): string {
  const trimmed = rawContact.trim();
  const digits = trimmed.replace(/[^\d+]/g, "");
  if (/^(\+?62|0)\d{8,14}$/.test(digits)) {
    const waNumber = digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits.replace(/^\+/, "");
    return `https://wa.me/${waNumber}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Fallback to tel link only for numeric characters
  }
  if (/^\+?\d{8,15}$/.test(digits)) {
    return `tel:${digits}`;
  }
  return "#";
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const registerSchema = z.object({
  nama: z.string().trim().min(3, "Nama lengkap minimal 3 huruf."),
  email: z.string().trim().email("Format email belum valid, contoh: andi@contoh.id."),
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter agar akun aman."),
  peran: z.enum(["UMKM", "KREATOR"], {
    error: "Pilih peran sebagai Pemilik UMKM atau Kreator Lokal.",
  }),
  namaUsahaAtauStudio: z
    .string()
    .trim()
    .min(3, "Nama usaha atau studio minimal 3 huruf."),
  kategori: z.string().trim().min(2, "Pilih kategori utama."),
  area: z.string().trim().min(2, "Pilih wilayah atau kecamatan."),
  kontak: z
    .string()
    .trim()
    .min(9, "Masukkan nomor WhatsApp atau telepon aktif minimal 9 digit."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Format email belum valid."),
  password: z.string().min(1, "Masukkan kata sandi Anda."),
});

export const decisionCommitSchema = z
  .object({
    masalahId: z.string().min(1),
    jenis: z.enum(["KREATOR", "SUPPLIER"]),
    alternatifTerpilihId: z.string().min(1, "Pilih salah satu kandidat terlebih dahulu."),
    peringkatTeratasId: z.string().min(1),
    alasan: z.string().trim().optional(),
  })
  .superRefine((val, ctx) => {
    const berbeda = val.alternatifTerpilihId !== val.peringkatTeratasId;
    if (berbeda && (!val.alasan || val.alasan.trim().length < 10)) {
      ctx.addIssue({
        code: "custom",
        path: ["alasan"],
        message:
          "Karena berbeda dari peringkat rekomendasi teratas, tulis alasan minimal 10 karakter (BR-05 / FR-51).",
      });
    }
  });

