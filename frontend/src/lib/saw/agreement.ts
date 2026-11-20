import { formatRupiah, sanitizeContactHref } from "../validators";

export interface CreatorAgreementPayload {
  umkmNama: string;
  kreatorNama: string;
  briefJudul: string;
  briefDeskripsi: string;
  tenggatHari: number;
  anggaranMaks: number;
  tarifMulaiLabel: string;
  sawRank: number;
  sawScore: number;
  batasRevisi: string;
  skemaPembayaran: string;
}

export function buildCreatorAgreementWhatsApp(input: CreatorAgreementPayload): string {
  const lines = [
    `Halo ${input.kreatorNama},`,
    `Saya dari *${input.umkmNama}* (via Pasar Lokal Pintar).`,
    "",
    `Kami memilih studio Anda untuk kebutuhan: *${input.briefJudul}* (Peringkat #${input.sawRank}, Skor SAW ${input.sawScore.toFixed(3)}).`,
    "",
    `Ringkasan Brief: ${input.briefDeskripsi}`,
    `- Estimasi tarif awal: ${input.tarifMulaiLabel}`,
    `- Anggaran maksimal UMKM: ${formatRupiah(input.anggaranMaks)}`,
    `- Target waktu selesai: maksimal ${input.tenggatHari} hari`,
    `- Ketentuan revisi: ${input.batasRevisi}`,
    `- Skema pembayaran langsung: ${input.skemaPembayaran}`,
    "",
    "Catatan: Kesepakatan akhir dan pembayaran dilakukan langsung antar pihak tanpa potongan platform (0% komisi). Apakah jadwal Anda tersedia untuk mulai berdiskusi?",
  ];
  return lines.join("\n");
}

export function buildAgreementWhatsAppHref(kontak: string, message: string): string {
  const baseHref = sanitizeContactHref(kontak);
  if (baseHref.startsWith("https://wa.me/")) {
    return `${baseHref}?text=${encodeURIComponent(message)}`;
  }
  return baseHref;
}

