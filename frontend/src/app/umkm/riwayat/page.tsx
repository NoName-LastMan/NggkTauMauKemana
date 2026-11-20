import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ChartBar } from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { getAuthToken } from "@/lib/auth/session";
import { getUmkmRiwayat, type ApiLogKeputusan } from "@/lib/api-client";
import type { DecisionOutcome } from "@/lib/saw/health";
import { AppShell } from "@/components/layout/AppShell";
import {
  HistoryLedgerClient,
  type DecisionHistoryItem,
  type DecisionSnapshotRow,
} from "@/components/history/HistoryLedgerClient";
import { SkeletonRows } from "@/components/ui/StateViews";

const LABEL_MAP: Record<string, string> = {
  harga: "Harga",
  rating: "Rating",
  kesesuaian: "Kesesuaian Lokasi & Kategori",
  kualitas: "Kualitas Bahan",
  waktuKirim: "Waktu Kirim",
  kategori: "Kategori Brief",
  jumlahAlternatif: "Jumlah Alternatif",
  kandidatLolos: "Kandidat Lolos",
  kandidatGugur: "Kandidat Gugur",
  catatanGugur: "Catatan Gugur",
};

function parseBobot(raw: unknown): Array<{ nama: string; persen: number }> {
  let data = raw;
  if (typeof raw === "string") {
    try { data = JSON.parse(raw); } catch { return []; }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return [];
  return Object.entries(data as Record<string, unknown>).map(([key, val]) => {
    const num = typeof val === "number" ? val : Number(val);
    const safeNum = Number.isFinite(num) ? num : 0;
    const persen = safeNum <= 1 ? Math.round(safeNum * 100) : Math.round(safeNum);
    return {
      nama: LABEL_MAP[key] ?? key,
      persen,
    };
  });
}

function parseRingkasan(raw: unknown): Array<{ label: string; value: string }> {
  let data = raw;
  if (typeof raw === "string") {
    try { data = JSON.parse(raw); } catch { return []; }
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return [];
  return Object.entries(data as Record<string, unknown>)
    .filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== "")
    .map(([key, val]) => ({
      label: LABEL_MAP[key] ?? key,
      value: String(val),
    }));
}

function parsePeringkat(raw: unknown): DecisionSnapshotRow[] {
  let data = raw;
  if (typeof raw === "string") {
    try { data = JSON.parse(raw); } catch { return []; }
  }
  if (!Array.isArray(data)) return [];
  const rows: DecisionSnapshotRow[] = [];
  data.forEach((entry, index) => {
    if (!entry || typeof entry !== "object") return;
    const rec = entry as Record<string, unknown>;
    rows.push({
      nama: typeof rec.nama === "string" ? rec.nama : `Kandidat ${index + 1}`,
      peringkat: typeof rec.peringkat === "number" ? rec.peringkat : index + 1,
      skor: typeof rec.skor === "number" ? rec.skor : 0,
      kontribusi: Array.isArray(rec.kontribusi) ? rec.kontribusi : undefined,
    });
  });
  return rows;
}

function resolveOutcome(log: ApiLogKeputusan): DecisionOutcome | null {
  if (log.jenis === "KREATOR" && log.historiKerja) {
    return {
      source: "HISTORI_KERJA",
      status: log.historiKerja.selesai ? "SESUAI_HARAPAN" : "BATAL",
      rating: log.historiKerja.rating || 0,
      catatan: log.historiKerja.catatan,
    };
  }
  if (log.jenis === "SUPPLIER" && log.statusHasil) {
    return {
      source: "EVALUASI_SUPPLIER",
      status: log.statusHasil,
      rating: log.ratingHasil || 0,
      catatan: log.catatanEvaluasi,
    };
  }
  return null;
}

async function HistoryContent() {
  const { session } = await requireUmkmWorkspace();
  const token = (await getAuthToken()) || "";

  const logs = await getUmkmRiwayat(token).catch(() => []);

  const items: DecisionHistoryItem[] = logs.map((log) => ({
    id: log.id,
    masalahId: log.masalahId,
    judul: log.masalah?.judul || `Keputusan ${log.jenis}`,
    jenis: log.jenis,
    referensiId: log.masalah?.referensiId || null,
    rekomendasiSistem: log.rekomendasiSistem,
    pilihanAkhir: log.pilihanAkhir,
    berbedaDariSaran: log.berbedaDariSaran,
    alasan: log.alasan,
    waktuIso: typeof log.waktu === "string" ? log.waktu : new Date(log.waktu).toISOString(),
    bobotDipakai: parseBobot(log.bobotDipakai),
    ringkasanMasukan: parseRingkasan(log.ringkasanMasukan),
    peringkat: parsePeringkat(log.masalah?.hasil?.peringkatJson),
    outcome: resolveOutcome(log),
  }));

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--color-rule)] pb-5">
          <div className="space-y-1">
            <Link
              href="/umkm"
              className="inline-flex items-center gap-1.5 caption-4 text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors"
            >
              <ArrowLeft size={14} weight="regular" />
              <span>Kembali ke Beranda UMKM</span>
            </Link>
            <h1 className="heading-3 text-[var(--color-ink)]">Buku Riwayat Keputusan Usaha</h1>
            <p className="body-6 text-[var(--color-ink-2)] max-w-[65ch]">
              Audit lengkap setiap keputusan pemilihan mitra kreator dan supplier yang didukung
              algoritma SAW, dilengkapi pembobotan dan alasan keputusan pemilik.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dampak"
              className="btn btn--secondary btn--sm"
              title="Lihat ringkasan dampak agregat platform"
            >
              <ChartBar size={16} weight="regular" />
              <span>Lihat Dampak Agregat</span>
            </Link>
          </div>
        </div>

        <HistoryLedgerClient items={items} />
      </div>
    </AppShell>
  );
}

export default function UmkmRiwayatPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-12">
          <SkeletonRows rows={5} />
        </div>
      }
    >
      <HistoryContent />
    </Suspense>
  );
}
