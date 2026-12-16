import type { ApiPermintaanJasa } from "../api-client";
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

export interface AgreedOrderTerms {
  hargaDisepakati: number;
  estimasiHari: number;
  judulKerja: string;
  deliverables: string;
  revisiLabel: string;
  sumberKesepakatan: "PROPOSAL" | "PAKET" | "BRIEF";
}

/**
 * Menentukan syarat kesepakatan kanonis untuk MoU 1-halaman & draf WhatsApp:
 * - Untuk BRIEF dengan proposal DITERIMA: menggunakan hargaTawaran & estimasiHari proposal pemenang.
 * - Untuk PAKET_LANGSUNG: menggunakan detail paket LayananKreator.
 * - Fallback: menggunakan anggaranMaks & tenggatHari pada PermintaanJasa.
 */
export function resolveAgreedTerms(order: ApiPermintaanJasa): AgreedOrderTerms {
  const acceptedOffer = (order.penawaran || []).find((p) => p.status === "DITERIMA");

  if (order.tipe === "PAKET_LANGSUNG" && order.layanan) {
    return {
      hargaDisepakati: order.layanan.harga || order.anggaranMaks,
      estimasiHari: order.layanan.estimasiHari || order.tenggatHari,
      judulKerja: order.layanan.judul,
      deliverables: order.layanan.deliverables || order.deskripsi,
      revisiLabel: `Maksimal ${order.layanan.jumlahRevisi ?? 2}x revisi minor`,
      sumberKesepakatan: "PAKET",
    };
  }

  if (acceptedOffer) {
    return {
      hargaDisepakati: acceptedOffer.hargaTawaran || order.anggaranMaks,
      estimasiHari: acceptedOffer.estimasiHari || order.tenggatHari,
      judulKerja: `Kolaborasi ${order.kategoriJasa}`,
      deliverables: acceptedOffer.pesanProposal || order.deskripsi,
      revisiLabel: "Sesuai kesepakatan ruang lingkup brief (disarankan maks. 2x revisi minor)",
      sumberKesepakatan: "PROPOSAL",
    };
  }

  return {
    hargaDisepakati: order.anggaranMaks,
    estimasiHari: order.tenggatHari,
    judulKerja: order.layanan?.judul || `Kolaborasi ${order.kategoriJasa}`,
    deliverables: order.layanan?.deliverables || order.deskripsi,
    revisiLabel:
      order.layanan?.jumlahRevisi !== undefined
        ? `Maksimal ${order.layanan.jumlahRevisi}x revisi minor`
        : "Sesuai kesepakatan kedua belah pihak",
    sumberKesepakatan: "BRIEF",
  };
}

export function buildOrderWhatsAppMessage(
  order: ApiPermintaanJasa,
  viewerRole: "UMKM" | "KREATOR"
): string {
  const terms = resolveAgreedTerms(order);
  const umkmNama = order.umkm?.namaUsaha || "Mitra UMKM";
  const kreatorNama = order.kreatorTerpilih?.namaStudio || "Kreator Lokal";

  const greeting =
    viewerRole === "UMKM"
      ? `Halo ${kreatorNama}, saya dari *${umkmNama}* (via Pasar Lokal Pintar).`
      : `Halo ${umkmNama}, saya dari *${kreatorNama}* (via Pasar Lokal Pintar).`;

  const lines = [
    greeting,
    "",
    `Terkait pesanan: *${terms.judulKerja}* (${order.tipe === "PAKET_LANGSUNG" ? "Paket Langsung" : "Brief Kolaborasi"})`,
    `- Kebutuhan: ${order.deskripsi}`,
    `- Hasil yang disepakati: ${terms.deliverables}`,
    `- Nilai disepakati: ${formatRupiah(terms.hargaDisepakati)}`,
    `- Target waktu: ${terms.estimasiHari} hari kerja`,
    `- Ketentuan revisi: ${terms.revisiLabel}`,
    "",
    "Catatan: Kesepakatan akhir dan pembayaran dilakukan langsung antar pihak tanpa potongan platform (0% komisi). Mari kita koordinasikan langkah pengerjaannya.",
  ];
  return lines.join("\n");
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
