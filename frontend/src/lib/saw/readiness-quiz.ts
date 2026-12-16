export type FotoQualityLevel = "seadanya" | "cukup" | "profesional";
export type KemasanQualityLevel = "polos" | "stiker" | "bermerek";
export type KontenQualityLevel = "jarang" | "kadang" | "rutin";
export type EtalaseQualityLevel = "belum" | "chat" | "rapi";

export interface ReadinessQuizInput {
  foto: FotoQualityLevel;
  kemasan: KemasanQualityLevel;
  konten: KontenQualityLevel;
  etalase: EtalaseQualityLevel;
  anggaran: number;
  tenggatHari: number;
}

export interface ReadinessDimensionBar {
  id: "foto" | "kemasan" | "konten" | "etalase";
  label: string;
  score: number;
}

export interface ReadinessQuizResult {
  scorePercent: number;
  levelLabel: "Rintisan" | "Berkembang" | "Siap Bersaing";
  recommendedKategoriSlug: "foto-produk" | "desain-logo-kemasan" | "konten-promosi";
  recommendedKategoriNama: "Foto Produk" | "Desain Logo & Kemasan" | "Konten Promosi";
  needsStorefrontSetup: boolean;
  maxHarga: number;
  tenggatHari: number;
  headline: string;
  nextSteps: string[];
  dimensions: ReadinessDimensionBar[];
}

const FOTO_SCORE: Record<FotoQualityLevel, number> = {
  seadanya: 20,
  cukup: 62,
  profesional: 100,
};

const KEMASAN_SCORE: Record<KemasanQualityLevel, number> = {
  polos: 18,
  stiker: 60,
  bermerek: 100,
};

const KONTEN_SCORE: Record<KontenQualityLevel, number> = {
  jarang: 20,
  kadang: 60,
  rutin: 100,
};

const ETALASE_SCORE: Record<EtalaseQualityLevel, number> = {
  belum: 15,
  chat: 58,
  rapi: 100,
};

export function computeReadinessScore(input: ReadinessQuizInput): ReadinessQuizResult {
  const sFoto = FOTO_SCORE[input.foto];
  const sKemasan = KEMASAN_SCORE[input.kemasan];
  const sKonten = KONTEN_SCORE[input.konten];
  const sEtalase = ETALASE_SCORE[input.etalase];

  const weighted = sFoto * 0.3 + sKemasan * 0.28 + sKonten * 0.2 + sEtalase * 0.22;
  const scorePercent = Math.max(10, Math.min(100, Math.round(weighted)));

  const levelLabel: ReadinessQuizResult["levelLabel"] =
    scorePercent < 45 ? "Rintisan" : scorePercent < 80 ? "Berkembang" : "Siap Bersaing";

  let recommendedKategoriSlug: ReadinessQuizResult["recommendedKategoriSlug"] = "foto-produk";
  let recommendedKategoriNama: ReadinessQuizResult["recommendedKategoriNama"] = "Foto Produk";

  if (sFoto < 50 || (sFoto <= sKemasan && sFoto <= sKonten && sFoto < 90)) {
    recommendedKategoriSlug = "foto-produk";
    recommendedKategoriNama = "Foto Produk";
  } else if (sKemasan < 50 || (sKemasan <= sKonten && sKemasan < 90)) {
    recommendedKategoriSlug = "desain-logo-kemasan";
    recommendedKategoriNama = "Desain Logo & Kemasan";
  } else {
    recommendedKategoriSlug = "konten-promosi";
    recommendedKategoriNama = "Konten Promosi";
  }

  const maxHarga = Math.max(100000, Math.round(input.anggaran || 250000));
  const tenggatHari = Math.max(1, Math.min(30, Math.round(input.tenggatHari || 5)));
  const needsStorefrontSetup = input.etalase === "belum";

  const headline =
    levelLabel === "Rintisan"
      ? `Prioritaskan ${recommendedKategoriNama} agar tampilan produk langsung meyakinkan pembeli baru.`
      : levelLabel === "Berkembang"
      ? `Fondasi usaha sudah berjalan — tingkatkan ${recommendedKategoriNama} untuk menaikkan nilai jual.`
      : `Visual usaha sudah matang — jaga konsistensi ${recommendedKategoriNama} untuk memperluas pelanggan.`;

  const nextSteps: string[] = [];
  if (needsStorefrontSetup) {
    nextSteps.push("Aktifkan etalase digital 0% komisi & pilih salah satu dari 10 tema toko siap pakai.");
  }
  if (sFoto < 90) {
    nextSteps.push("Rapikan foto menu/produk utama dengan pencahayaan bersih bersama fotografer lokal.");
  }
  if (sKemasan < 90) {
    nextSteps.push("Perkuat identitas stiker label atau kemasan pouch agar siap titip jual & oleh-oleh.");
  }
  if (sKonten < 90 || nextSteps.length < 2) {
    nextSteps.push("Jadwalkan konten video/foto singkat berkala agar toko mudah ditemukan warga sekitar.");
  }

  return {
    scorePercent,
    levelLabel,
    recommendedKategoriSlug,
    recommendedKategoriNama,
    needsStorefrontSetup,
    maxHarga,
    tenggatHari,
    headline,
    nextSteps: nextSteps.slice(0, 3),
    dimensions: [
      { id: "foto", label: "Foto Produk", score: sFoto },
      { id: "kemasan", label: "Kemasan & Label", score: sKemasan },
      { id: "konten", label: "Konten Promosi", score: sKonten },
      { id: "etalase", label: "Etalase Digital", score: sEtalase },
    ],
  };
}
