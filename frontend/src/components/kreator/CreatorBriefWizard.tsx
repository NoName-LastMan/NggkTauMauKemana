"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowCounterClockwise, ArrowRight, CheckCircle, Lightning, Sparkle, WarningCircle } from "@phosphor-icons/react";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";

interface CreatorCandidate {
  id: string;
  namaStudio: string;
  kategoriNama: string;
  lokasiNama: string;
  hargaMulai: number;
  estimasiHari: number;
  kapasitasTersedia: boolean;
  ratingHistori: number;
  contohGambar: string;
  contohJudul: string;
}

interface ExistingRequest {
  id: string;
  kategoriJasa: string;
  deskripsi: string;
  anggaranMaks: number;
  tenggatHari: number;
  status: string;
  kreatorTerpilihId: string | null;
  kreatorTerpilihNama: string | null;
  sudahDinilaiKerja: boolean;
}

export interface BriefPrefill {
  kategori?: string;
  anggaran?: string;
  tenggat?: string;
  studioId?: string;
  studioNama?: string;
  paketJudul?: string;
  deliverables?: string;
  sumber?: string;
}

const BRIEF_TEMPLATES = [
  {
    id: "foto-menu",
    label: "Foto 10 Menu Etalase",
    kategori: "Foto Produk",
    anggaran: "220000",
    tenggat: "4",
    deskripsi:
      "Foto 10 menu produk unggulan dengan pencahayaan alami dan sudut rapi, hasil file siap unggah ke etalase digital serta katalog WhatsApp.",
  },
  {
    id: "label-kemasan",
    label: "Desain Label & Kemasan",
    kategori: "Desain Logo & Kemasan",
    anggaran: "275000",
    tenggat: "5",
    deskripsi:
      "Perancangan stiker label dan kemasan pouch siap cetak (format PDF dan PNG) agar produk tampil meyakinkan di etalase maupun rak titip jual.",
  },
  {
    id: "logo-menu",
    label: "Logo & Papan Menu Gerai",
    kategori: "Desain Logo & Kemasan",
    anggaran: "200000",
    tenggat: "4",
    deskripsi:
      "Pembuatan logo ringkas, palet warna usaha, serta desain papan menu meja kasir yang mudah dibaca oleh pembeli sekitar.",
  },
  {
    id: "video-promo",
    label: "3 Video Pendek Promosi",
    kategori: "Konten Promosi",
    anggaran: "210000",
    tenggat: "4",
    deskripsi:
      "Produksi 3 video vertikal berdurasi 30 detik menyoroti proses pembuatan harian dan keunggulan produk lengkap dengan draf takarir promosi.",
  },
] as const;

function resolveCategoryName(
  categories: Array<{ id: string; nama: string }>,
  raw?: string
): string {
  const fallback = categories[1]?.nama ?? categories[0]?.nama ?? "Foto Produk";
  if (!raw) return fallback;
  const lower = raw.trim().toLowerCase();
  const exact = categories.find((c) => c.nama.toLowerCase() === lower);
  if (exact) return exact.nama;
  const firstWord = lower.split(/[\s-]+/)[0];
  const partial = categories.find((c) => c.nama.toLowerCase().includes(firstWord));
  return partial?.nama ?? fallback;
}

function buildPrefillDescription(prefill?: BriefPrefill): string {
  if (!prefill) return "";
  if (prefill.paketJudul) {
    const deliv = prefill.deliverables ? ` (${prefill.deliverables})` : "";
    return `Mengajukan kolaborasi paket "${prefill.paketJudul}"${deliv}${
      prefill.studioNama ? ` bersama ${prefill.studioNama}` : ""
    }. Mohon bantu siapkan jadwal sesi dan penyesuaian kebutuhan produk usaha kami.`;
  }
  if (prefill.sumber === "diagnosa" && prefill.kategori) {
    return `Berdasarkan diagnosa kesiapan usaha, kami membutuhkan bantuan ${prefill.kategori} agar tampilan produk di etalase digital lebih rapi dan dipercaya pembeli.`;
  }
  return "";
}

export function CreatorBriefWizard({
  creatorCategories,
  creators,
  existingRequests,
  prefill,
}: {
  creatorCategories: Array<{ id: string; nama: string }>;
  creators: CreatorCandidate[];
  existingRequests: ExistingRequest[];
  prefill?: BriefPrefill;
}) {
  const router = useRouter();
  const prefersReduced = Boolean(useReducedMotion());
  const defaultKategori = resolveCategoryName(creatorCategories, prefill?.kategori);

  const [kategoriJasa, setKategoriJasa] = React.useState(defaultKategori);
  const [deskripsi, setDeskripsi] = React.useState(() => buildPrefillDescription(prefill));
  const [anggaranMaks, setAnggaranMaks] = React.useState(() => {
    const num = Number(prefill?.anggaran);
    return Number.isFinite(num) && num >= 50000 ? String(Math.round(num)) : "250000";
  });
  const [tenggatHari, setTenggatHari] = React.useState(() => {
    const num = Number(prefill?.tenggat);
    return Number.isFinite(num) && num >= 1 && num <= 60 ? String(Math.round(num)) : "5";
  });
  const [showPrefillNotice, setShowPrefillNotice] = React.useState(Boolean(prefill));
  const [portfolioScores, setPortfolioScores] = React.useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const k of creators) {
      init[k.id] = prefill?.studioId && k.id === prefill.studioId ? 5 : 4;
    }
    return init;
  });

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [workDoneId, setWorkDoneId] = React.useState<string | null>(null);
  const [workRating, setWorkRating] = React.useState("5");
  const [workNote, setWorkNote] = React.useState("");

  const tenggatNum = Math.max(1, Number(tenggatHari) || 5);
  const matchingCreators = creators.filter((c) => c.kategoriNama === kategoriJasa);

  function applyBriefTemplate(tpl: (typeof BRIEF_TEMPLATES)[number]) {
    const matchedCat =
      creatorCategories.find((c) => c.nama.toLowerCase() === tpl.kategori.toLowerCase())?.nama ??
      creatorCategories.find((c) =>
        c.nama.toLowerCase().includes(tpl.kategori.toLowerCase().split(" ")[0])
      )?.nama;
    if (matchedCat) setKategoriJasa(matchedCat);
    setAnggaranMaks(tpl.anggaran);
    setTenggatHari(tpl.tenggat);
    setDeskripsi(tpl.deskripsi);
    setError(null);
  }

  function resetPrefillForm() {
    setKategoriJasa(creatorCategories[1]?.nama ?? creatorCategories[0]?.nama ?? "Foto Produk");
    setAnggaranMaks("250000");
    setTenggatHari("5");
    setDeskripsi("");
    setShowPrefillNotice(false);
    setError(null);
  }

  async function handleSubmitBrief(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (deskripsi.trim().length < 10) {
      setError("Tuliskan deskripsi kebutuhan minimal 10 karakter agar mudah dipahami kreator.");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await clientApiFetch<{ id: string }>(
        "/api/umkm/permintaan-jasa",
        {
          method: "POST",
          body: JSON.stringify({
            kategoriJasa,
            deskripsi,
            anggaranMaks: Number(anggaranMaks) || 250000,
            tenggatHari: tenggatNum,
          }),
        },
        "Gagal menyimpan permintaan jasa."
      );

      if (!data?.id) {
        setError("ID permintaan jasa tidak diterima dari server.");
        return;
      }

      // Simpan skor kecocokan portofolio di localStorage + query URL agar tidak hilang saat dibuka ulang
      try {
        window.localStorage.setItem(`plp_fit_${data.id}`, JSON.stringify(portfolioScores));
      } catch {
        // abaikan jika storage dibatasi
      }
      const scoreParam = encodeURIComponent(JSON.stringify(portfolioScores));
      router.push(`/umkm/kreator/rekomendasi/${data.id}?fit=${scoreParam}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Koneksi terganggu. Coba beberapa saat lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRecordWorkHistory(reqId: string, selesai: boolean) {
    setError(null);
    try {
      await clientApiFetch(
        "/api/umkm/permintaan-jasa",
        {
          method: "PATCH",
          body: JSON.stringify({
            permintaanId: reqId,
            selesai,
            rating: selesai ? Number(workRating) : 0,
            catatan:
              workNote || (selesai ? "Pekerjaan diselesaikan sesuai kesepakatan." : "Dibatalkan."),
          }),
        },
        "Gagal mencatat hasil kerja sama."
      );
      setWorkDoneId(null);
      setWorkNote("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mencatat hasil kerja sama.");
    }
  }

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Guided Brief Form */}
        <section className="lg:col-span-6 surface-elevated p-6 space-y-5">
          <div className="border-b border-[var(--color-rule)] pb-4 space-y-1">
            <h2 className="title-1 text-[var(--color-ink)]">
              Langkah 1: Rincian Kebutuhan Jasa
            </h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Jelaskan jenis jasa, target anggaran, dan tenggat hari agar sistem menyaring kandidat
              yang sesuai.
            </p>
          </div>

          {error && (
            <div role="alert" className="p-3 rounded-[8px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)] body-6 flex items-center gap-2">
              <WarningCircle size={18} weight="regular" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <AnimatePresence>
            {showPrefillNotice && prefill && (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0.9, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: prefersReduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="p-3.5 rounded-xl border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5 text-xs">
                  <p className="font-bold text-[var(--color-accent)] inline-flex items-center gap-1.5">
                    <Sparkle size={14} weight="fill" aria-hidden="true" />
                    <span>
                      {prefill.paketJudul
                        ? `Terisi otomatis dari paket "${prefill.paketJudul}"`
                        : "Terisi otomatis dari diagnosa kesiapan UMKM"}
                    </span>
                  </p>
                  <p className="text-[var(--color-ink-2)]">
                    {prefill.studioNama
                      ? `Skor kecocokan ${prefill.studioNama} otomatis diset 5/5 di langkah kanan.`
                      : "Silakan sesuaikan anggaran, tenggat, atau rincian kebutuhan sebelum menghitung SAW."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetPrefillForm}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] text-xs font-semibold text-[var(--color-ink)] hover:border-[var(--color-accent)] cursor-pointer shrink-0"
                >
                  <ArrowCounterClockwise size={13} weight="bold" aria-hidden="true" />
                  <span>Atur Ulang</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 1-Click Guided Brief Templates */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 caption-4 text-[var(--color-accent)]">
              <Lightning size={14} weight="fill" aria-hidden="true" />
              <span>Template brief cepat (isi otomatis, bebas disunting)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {BRIEF_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyBriefTemplate(tpl)}
                  className="min-h-[34px] px-3 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] caption-4 text-[var(--color-ink)] cursor-pointer transition-colors"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmitBrief} className="space-y-4">
            <Field id="brief-kat" label="Kategori jasa kreatif" required>
              {(props) => (
                <select
                  {...props}
                  value={kategoriJasa}
                  onChange={(e) => setKategoriJasa(e.target.value)}
                  className="input-field"
                >
                  {creatorCategories.map((c) => (
                    <option key={c.id} value={c.nama}>
                      {c.nama}
                    </option>
                  ))}
                </select>
              )}
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="brief-anggaran" label="Perkiraan anggaran (Rp)" required>
                {(props) => (
                  <input
                    {...props}
                    type="number"
                    min={50000}
                    value={anggaranMaks}
                    onChange={(e) => setAnggaranMaks(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
              <Field
                id="brief-tenggat"
                label="Tenggat waktu (hari)"
                required
                helperText="Dipakai menyaring ketersediaan kreator sebelum penilaian."
              >
                {(props) => (
                  <input
                    {...props}
                    type="number"
                    min={1}
                    max={60}
                    value={tenggatHari}
                    onChange={(e) => setTenggatHari(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
            </div>

            <Field id="brief-desc" label="Deskripsi kebutuhan produk" required>
              {(props) => (
                <textarea
                  {...props}
                  rows={3}
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Contoh: Butuh foto 8 produk kopi dan kemasan botol agar layak tampil di etalase digital."
                  className="input-field py-2.5 min-h-[96px]"
                />
              )}
            </Field>

            <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
              <span>{submitting ? "Menghitung Peringkat SAW..." : "Hitung Rekomendasi Kreator (SAW)"}</span>
              <ArrowRight size={18} weight="regular" aria-hidden="true" />
            </Button>
          </form>
        </section>

        {/* Right: Step 2 Visual Portfolio Fit Assessment (1-5) */}
        <section className="lg:col-span-6 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-6 space-y-5">
          <div className="border-b border-[var(--color-rule)] pb-4 space-y-1">
            <h2 className="title-1 text-[var(--color-ink)]">
              Langkah 2: Nilai Kecocokan Portofolio (1–5)
            </h2>
            <p className="body-6 text-[var(--color-ink-2)]">
              Tinjau contoh karya kreator kategori <strong>{kategoriJasa}</strong>. Kandidat yang
              tidak tersedia sebelum tenggat otomatis disaring keluar.
            </p>
          </div>

          <div className="space-y-4">
            {matchingCreators.map((k) => {
              const eligible = k.kapasitasTersedia && k.estimasiHari <= tenggatNum;
              return (
                <div
                  key={k.id}
                  className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--surface-elevated)] p-4 flex flex-col sm:flex-row gap-4 shadow-[var(--shadow-card)]"
                >
                  <div className="relative w-full sm:w-32 aspect-[4/3] shrink-0 rounded-[8px] overflow-hidden bg-[var(--color-paper-2)]">
                    <Image
                      src={k.contohGambar}
                      alt={k.contohJudul}
                      fill
                      unoptimized={k.contohGambar.startsWith("/uploads/")}
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="title-3 text-[var(--color-ink)]">{k.namaStudio}</h3>
                      <span
                        className={
                          eligible
                            ? "caption-4 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                            : "caption-4 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-error-subtle)] text-[var(--color-error)]"
                        }
                      >
                        {eligible ? "Memenuhi syarat" : "Tidak memenuhi syarat"}
                      </span>
                    </div>

                    <p className="caption-4 num">
                      Mulai {formatRupiah(k.hargaMulai)} / {k.estimasiHari} hari / Rating{" "}
                      {k.ratingHistori.toFixed(1)}
                    </p>

                    {eligible ? (
                      <div className="pt-1 flex items-center justify-between gap-2">
                        <label htmlFor={`fit-${k.id}`} className="caption-4 text-[var(--color-ink)]">
                          Kecocokan gaya (1–5):
                        </label>
                        <select
                          id={`fit-${k.id}`}
                          value={portfolioScores[k.id] ?? 4}
                          onChange={(e) =>
                            setPortfolioScores((prev) => ({
                              ...prev,
                              [k.id]: Number(e.target.value),
                            }))
                          }
                          className="input-field max-w-[160px] min-h-[36px] py-1"
                        >
                          <option value={5}>5 (Sangat Cocok)</option>
                          <option value={4}>4 (Cocok)</option>
                          <option value={3}>3 (Cukup)</option>
                          <option value={2}>2 (Kurang Cocok)</option>
                          <option value={1}>1 (Tidak Cocok)</option>
                        </select>
                      </div>
                    ) : (
                      <p className="caption-4 text-[var(--color-error)]">
                        {!k.kapasitasTersedia
                          ? "Kapasitas penuh saat ini."
                          : `Estimasi ${k.estimasiHari} hari melebihi tenggat ${tenggatNum} hari.`}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Existing Requests & FR-25 Work Completion Recording */}
      <section className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-4">
        <h2 className="title-2 text-[var(--color-ink)]">
          Daftar Permintaan Jasa Sebelumnya ({existingRequests.length})
        </h2>
        <div className="divide-y divide-[var(--color-rule)]">
          {existingRequests.map((req) => (
            <div key={req.id} className="py-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="body-4 text-[var(--color-ink)]">{req.kategoriJasa}</span>
                    <span className="caption-4 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)]">
                      {req.status}
                    </span>
                    {req.kreatorTerpilihNama && (
                      <span className="caption-4 text-[var(--color-accent)]">
                        Kreator: {req.kreatorTerpilihNama}
                      </span>
                    )}
                  </div>
                  <p className="body-6 text-[var(--color-ink-2)]">{req.deskripsi}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link href={`/umkm/kreator/rekomendasi/${req.id}`} className="btn btn--secondary btn--sm">
                    Lihat Hasil SAW
                  </Link>
                  {req.kreatorTerpilihId && !req.sudahDinilaiKerja && (
                    <button
                      type="button"
                      onClick={() => setWorkDoneId((prev) => (prev === req.id ? null : req.id))}
                      className="btn btn--quiet btn--sm"
                    >
                      <CheckCircle size={15} weight="regular" aria-hidden="true" />
                      <span className="whitespace-nowrap">Catat Hasil Kerja</span>
                    </button>
                  )}
                </div>
              </div>

              {workDoneId === req.id && (
                <div className="p-4 rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] flex flex-col sm:flex-row gap-3 items-end">
                  <div className="flex-1 w-full">
                    <Field id={`note-${req.id}`} label="Catatan hasil kerja sama">
                      {(props) => (
                        <input
                          {...props}
                          value={workNote}
                          onChange={(e) => setWorkNote(e.target.value)}
                          placeholder="Hasil foto rapi dan tepat waktu"
                          className="input-field"
                        />
                      )}
                    </Field>
                  </div>
                  <div className="w-full sm:w-44">
                    <Field
                      id={`rate-${req.id}`}
                      label="Rating selesai (1–5)"
                      helperText="Hanya dihitung jika selesai"
                    >
                      {(props) => (
                        <select
                          {...props}
                          value={workRating}
                          onChange={(e) => setWorkRating(e.target.value)}
                          className="input-field"
                        >
                          <option value="5">5 - Sangat Baik</option>
                          <option value="4">4 - Baik</option>
                          <option value="3">3 - Cukup</option>
                          <option value="2">2 - Kurang</option>
                          <option value="1">1 - Buruk</option>
                        </select>
                      )}
                    </Field>
                  </div>
                  <div className="flex gap-2 pb-5">
                    <Button size="sm" variant="primary" onClick={() => handleRecordWorkHistory(req.id, true)}>
                      Tandai Selesai
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleRecordWorkHistory(req.id, false)}>
                      Tidak Selesai
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

