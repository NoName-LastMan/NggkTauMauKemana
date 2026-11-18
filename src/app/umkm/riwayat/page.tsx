import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ChartBar } from "@phosphor-icons/react/dist/ssr";
import { requireUmkmWorkspace } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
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
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return [];
  return Object.entries(raw as Record<string, unknown>).map(([key, val]) => {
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
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return [];
  return Object.entries(raw as Record<string, unknown>)
    .filter(([, val]) => val !== null && val !== undefined && String(val).trim() !== "")
    .map(([key, val]) => ({
      label: LABEL_MAP[key] ?? key,
      value: String(val),
    }));
}

function parsePeringkat(raw: unknown): DecisionSnapshotRow[] {
  if (!Array.isArray(raw)) return [];
  const rows: DecisionSnapshotRow[] = [];
  raw.forEach((entry, index) => {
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

async function HistoryContent() {
  const { session, umkm } = await requireUmkmWorkspace();

  const logs = await prisma.logKeputusan.findMany({
    where: { penggunaId: session.userId },
    include: {
      masalah: {
        include: {
          hasil: true,
        },
      },
    },
    orderBy: { waktu: "desc" },
  });

  const items: DecisionHistoryItem[] = logs.map((log) => ({
    id: log.id,
    masalahId: log.masalahId,
    judul: log.masalah.judul,
    jenis: log.jenis,
    referensiId: log.masalah.referensiId,
    rekomendasiSistem: log.rekomendasiSistem,
    pilihanAkhir: log.pilihanAkhir,
    berbedaDariSaran: log.berbedaDariSaran,
    alasan: log.alasan,
    waktuIso: log.waktu.toISOString(),
    bobotDipakai: parseBobot(log.bobotDipakai),
    ringkasanMasukan: parseRingkasan(log.ringkasanMasukan),
    peringkat: parsePeringkat(log.masalah.hasil?.peringkatJson),
  }));

  return (
    <AppShell user={session}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--color-rule)] pb-5">
          <div className="space-y-2">
            <Link
              href="/umkm"
              className="inline-flex items-center gap-1.5 min-h-[36px] body-5 text-[var(--color-ink-2)] no-underline hover:text-[var(--color-ink)]"
            >
              <ArrowLeft size={16} weight="regular" aria-hidden="true" />
              <span>Kembali ke Beranda UMKM</span>
            </Link>
            <h1 className="heading-3 text-[var(--color-ink)]">
              Riwayat Keputusan & Alasan ({umkm.namaUsaha})
            </h1>
            <p className="body-6 text-[var(--color-ink-2)] max-w-[65ch]">
              Arsip transparan setiap pemilihan kreator dan supplier lengkap dengan bobot kriteria,
              snapshot skor SAW, serta alasan jika keputusan Anda berbeda dari rekomendasi teratas.
            </p>
          </div>

          <Link
            href="/dampak"
            className="min-h-[44px] px-4 py-2 rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper)] hover:bg-[var(--color-paper-2)] inline-flex items-center gap-2 body-5 text-[var(--color-ink)] no-underline shrink-0"
          >
            <ChartBar size={18} weight="regular" aria-hidden="true" />
            <span>Lihat Dampak Lokal</span>
          </Link>
        </div>

        <HistoryLedgerClient items={items} />
      </div>
    </AppShell>
  );
}

export default function UmkmHistoryPage() {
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

