"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  CheckCircle,
  WhatsappLogo,
  WarningCircle,
  Trash,
  Compass,
  ArrowUpRight,
  Star,
  TrendUp,
  Briefcase,
  CurrencyCircleDollar,
  CalendarCheck,
  MapPin,
} from "@phosphor-icons/react";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { ImageUploadInput } from "@/components/ui/ImageUploadInput";
import { clientApiFetch } from "@/lib/client-api";
import { buildGoogleMapsExternalUrl, resolveDistrictGeo } from "@/lib/maps";
import { formatRupiah, sanitizeContactHref } from "@/lib/validators";
import { cn } from "@/lib/cn";

interface KreatorProfile {
  id: string;
  namaStudio: string;
  bio: string;
  kategoriId: string;
  lokasiId: string;
  hargaMulai: number;
  estimasiHari: number;
  kapasitasTersedia: boolean;
  ratingHistori: number;
  kontak: string;
  statusVerifikasi: string;
}

interface PortofolioItem {
  id: string;
  judul: string;
  ringkasan: string;
  gambar: string;
  tahun: number;
}

interface IncomingRequest {
  id: string;
  kategoriJasa: string;
  deskripsi: string;
  anggaranMaks: number;
  tenggatHari: number;
  status: string;
  umkmNama: string;
  umkmKontak: string;
  umkmLokasi: string;
}

interface SelectOption {
  id: string;
  nama: string;
}

interface OpportunityRadarItem {
  lokasiId: string;
  lokasiNama: string;
  kategoriJasa: string;
  jumlahBrief: number;
  kreatorAktif: number;
}

interface CreatorPeerBenchmark {
  id: string;
  kategoriId: string;
  kategoriNama: string;
  hargaMulai: number;
  estimasiHari: number;
  ratingHistori: number;
  kapasitasTersedia: boolean;
}

interface CreatorWorkHistory {
  id: string;
  selesai: boolean;
  rating: number;
  catatan: string | null;
}

const PORTFOLIO_IMAGE_PRESETS = [
  { label: "Sesi Foto Produk Studio", value: "/images/creator-studio-session.jpg" },
  { label: "Desain Kemasan & Label", value: "/images/creator-packaging-design.jpg" },
  { label: "Foto Menu Kopi & Roti", value: "/images/hero-umkm-kopi.jpg" },
  { label: "Foto Kriya & Wastra", value: "/images/umkm-kriya-fashion.jpg" },
];

export function KreatorWorkspaceClient({
  kreator,
  portofolio,
  requests,
  categories,
  locations,
  opportunityRadar = [],
  history = [],
  peers = [],
}: {
  kreator: KreatorProfile;
  portofolio: PortofolioItem[];
  requests: IncomingRequest[];
  categories: SelectOption[];
  locations: SelectOption[];
  opportunityRadar?: OpportunityRadarItem[];
  history?: CreatorWorkHistory[];
  peers?: CreatorPeerBenchmark[];
}) {
  const router = useRouter();
  const [namaStudio, setNamaStudio] = React.useState(kreator.namaStudio);
  const [bio, setBio] = React.useState(kreator.bio);
  const [kategoriId, setKategoriId] = React.useState(kreator.kategoriId);
  const [lokasiId, setLokasiId] = React.useState(kreator.lokasiId);
  const [hargaMulai, setHargaMulai] = React.useState(String(kreator.hargaMulai));
  const [estimasiHari, setEstimasiHari] = React.useState(String(kreator.estimasiHari));
  const [kapasitasTersedia, setKapasitasTersedia] = React.useState(kreator.kapasitasTersedia);
  const [kontak, setKontak] = React.useState(kreator.kontak);
  const [saving, setSaving] = React.useState(false);
  const [togglingSlot, setTogglingSlot] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  const [judulKarya, setJudulKarya] = React.useState("");
  const [ringkasanKarya, setRingkasanKarya] = React.useState("");
  const [gambarKarya, setGambarKarya] = React.useState(PORTFOLIO_IMAGE_PRESETS[0].value);
  const [addingKarya, setAddingKarya] = React.useState(false);

  // Real SAW Competitiveness & Studio Metrics
  const sameCategoryPeers = React.useMemo(() => {
    const filtered = peers.filter((p) => p.kategoriId === kategoriId);
    return filtered.length > 0 ? filtered : peers;
  }, [peers, kategoriId]);

  const currentRate = Number(hargaMulai) || kreator.hargaMulai;
  const currentDays = Number(estimasiHari) || kreator.estimasiHari;
  const avgCategoryRate =
    sameCategoryPeers.length > 0
      ? Math.round(
          sameCategoryPeers.reduce((sum, p) => sum + p.hargaMulai, 0) / sameCategoryPeers.length
        )
      : currentRate;
  const avgCategoryDays =
    sameCategoryPeers.length > 0
      ? Number(
          (
            sameCategoryPeers.reduce((sum, p) => sum + p.estimasiHari, 0) /
            sameCategoryPeers.length
          ).toFixed(1)
        )
      : currentDays;
  const rateDiffPct =
    avgCategoryRate > 0 ? Math.round(((avgCategoryRate - currentRate) / avgCategoryRate) * 100) : 0;
  const sortedByRating = [...sameCategoryPeers].sort((a, b) => b.ratingHistori - a.ratingHistori);
  const ratingRank = Math.max(
    1,
    sortedByRating.findIndex((p) => p.id === kreator.id) + 1 || 1
  );
  const activeCategoryName =
    categories.find((c) => c.id === kategoriId)?.nama ||
    sameCategoryPeers[0]?.kategoriNama ||
    "Jasa Kreatif";

  const completedHistory = history.filter((h) => h.selesai);
  const onTimePct =
    history.length > 0 ? Math.round((completedHistory.length / history.length) * 100) : 100;
  const estMonthlyValue = Math.max(1, completedHistory.length) * currentRate;

  async function handleQuickSlotToggle() {
    const nextSlot = !kapasitasTersedia;
    setTogglingSlot(true);
    setMsg(null);
    setErr(null);
    setKapasitasTersedia(nextSlot);
    try {
      await clientApiFetch(
        "/api/kreator/profil",
        {
          method: "PATCH",
          body: JSON.stringify({ kapasitasTersedia: nextSlot }),
        },
        "Gagal memperbarui status slot proyek."
      );
      setMsg(
        nextSlot
          ? "Slot proyek minggu ini dibuka. Studio Anda kini tampil pada pencarian UMKM."
          : "Slot proyek minggu ini ditutup sementara tanpa memengaruhi rating histori Anda."
      );
      router.refresh();
    } catch (e) {
      setKapasitasTersedia(!nextSlot);
      setErr(e instanceof Error ? e.message : "Gagal memperbarui status slot.");
    } finally {
      setTogglingSlot(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setSaving(true);
    try {
      await clientApiFetch(
        "/api/kreator/profil",
        {
          method: "PATCH",
          body: JSON.stringify({
            namaStudio,
            bio,
            kategoriId,
            lokasiId,
            hargaMulai: Number(hargaMulai),
            estimasiHari: Number(estimasiHari),
            kapasitasTersedia,
            kontak,
          }),
        },
        "Gagal memperbarui profil kreator."
      );
      setMsg("Profil kreator dan status ketersediaan berhasil disimpan.");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddPortfolio(e: React.FormEvent) {
    e.preventDefault();
    if (judulKarya.trim().length < 3) return;
    setErr(null);
    setAddingKarya(true);
    try {
      await clientApiFetch(
        "/api/kreator/portofolio",
        {
          method: "POST",
          body: JSON.stringify({
            judul: judulKarya,
            ringkasan: ringkasanKarya || "Contoh karya profesional untuk UMKM lokal.",
            gambar: gambarKarya,
          }),
        },
        "Gagal menambahkan karya portofolio."
      );
      setJudulKarya("");
      setRingkasanKarya("");
      setMsg("Karya portofolio baru berhasil ditambahkan.");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal menambahkan karya portofolio.");
    } finally {
      setAddingKarya(false);
    }
  }

  async function handleDeletePortfolio(id: string) {
    setErr(null);
    setMsg(null);
    try {
      await clientApiFetch(
        `/api/kreator/portofolio/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Gagal menghapus karya portofolio."
      );
      setMsg("Karya portofolio berhasil dihapus.");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal menghapus karya portofolio.");
    }
  }

  return (
    <div className="space-y-8">
      {/* 1. Studio Career Stats + Quick Slot Switch */}
      <section aria-label="Statistik studio kreator" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card p-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="caption-4">Brief Masuk Aktif</p>
            <Briefcase size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="heading-3 font-mono num text-[var(--color-ink)]">{requests.length}</p>
          <p className="caption-4">Permintaan UMKM Semarang</p>
        </div>

        <div className="surface-card p-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="caption-4">Ketepatan Proyek</p>
            <CheckCircle size={18} weight="fill" aria-hidden="true" className="text-[var(--color-success)]" />
          </div>
          <p className="heading-3 font-mono num text-[var(--color-ink)]">{onTimePct}%</p>
          <p className="caption-4">{completedHistory.length} proyek tercatat selesai</p>
        </div>

        <div className="surface-card p-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="caption-4">Rating Histori UMKM</p>
            <Star size={18} weight="fill" aria-hidden="true" className="text-[var(--color-amber)]" />
          </div>
          <p className="heading-3 font-mono num text-[var(--color-ink)]">
            {kreator.ratingHistori.toFixed(1)}
            <span className="body-5 text-[var(--color-muted)]"> / 5.0</span>
          </p>
          <p className="caption-4">
            Top {ratingRank} di kategori {activeCategoryName}
          </p>
        </div>

        <div className="surface-card p-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="caption-4">Estimasi Nilai Proyek</p>
            <CurrencyCircleDollar size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          </div>
          <p className="title-1 font-mono num text-[var(--color-ink)] mt-1">
            {formatRupiah(estMonthlyValue)}
          </p>
          <p className="caption-4">100% langsung ke kreator (0% komisi)</p>
        </div>
      </section>

      {/* 2. SAW Competitiveness Intelligence Card + Instant Slot Toggle */}
      <section
        aria-labelledby="daya-saing-saw-heading"
        className="surface-elevated p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--color-rule)] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <TrendUp size={19} weight="bold" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="daya-saing-saw-heading" className="title-1 text-[var(--color-ink)]">
                Posisi Daya Saing Anda di Penilaian SAW
              </h2>
            </div>
            <p className="body-6 text-[var(--color-ink-2)]">
              Perbandingan otomatis tarif, rating, dan estimasi pengerjaan terhadap kreator{" "}
              {activeCategoryName} lainnya di Kota Semarang.
            </p>
          </div>

          <button
            type="button"
            disabled={togglingSlot}
            onClick={handleQuickSlotToggle}
            aria-pressed={kapasitasTersedia}
            className={cn(
              "inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[var(--radius-pill)] border body-5 font-semibold cursor-pointer shrink-0 transition-colors",
              kapasitasTersedia
                ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)]"
            )}
          >
            <CalendarCheck size={17} weight={kapasitasTersedia ? "fill" : "regular"} aria-hidden="true" />
            <span>
              {togglingSlot
                ? "Memperbarui..."
                : kapasitasTersedia
                ? "Slot Proyek Minggu Ini: Dibuka"
                : "Slot Proyek Minggu Ini: Ditutup"}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-1.5">
            <p className="caption-4 text-[var(--color-accent)] font-semibold">Daya Saing Tarif</p>
            <p className="body-4 text-[var(--color-ink)]">
              {rateDiffPct >= 0
                ? `${rateDiffPct}% lebih hemat dari rata-rata`
                : `${Math.abs(rateDiffPct)}% di atas rata-rata kategori`}
            </p>
            <p className="caption-2">
              Tarif Anda <strong className="num">{formatRupiah(currentRate)}</strong> dibanding
              rata-rata {activeCategoryName} Semarang{" "}
              <strong className="num">{formatRupiah(avgCategoryRate)}</strong>.
            </p>
          </div>

          <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-1.5">
            <p className="caption-4 text-[var(--color-success)] font-semibold">Peringkat Reputasi</p>
            <p className="body-4 text-[var(--color-ink)]">
              Top {ratingRank} dari {Math.max(1, sameCategoryPeers.length)} kreator sejenis
            </p>
            <p className="caption-2">
              Rating histori <strong className="num">{kreator.ratingHistori.toFixed(1)}</strong>{" "}
              menjadi bobot penting saat UMKM mencari mitra jangka panjang.
            </p>
          </div>

          <div className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-1.5">
            <p className="caption-4 text-[var(--color-ink-2)] font-semibold">Saran Percepatan</p>
            <p className="body-4 text-[var(--color-ink)]">
              {!kapasitasTersedia
                ? "Aktifkan slot agar muncul di SAW"
                : currentDays <= avgCategoryDays
                ? `Estimasi ${currentDays} hari sudah kompetitif`
                : `Pertimbangkan estimasi di bawah ${Math.ceil(avgCategoryDays)} hari`}
            </p>
            <p className="caption-2">
              Rata-rata estimasi pengerjaan kategori ini adalah{" "}
              <strong className="num">{avgCategoryDays} hari</strong> kerja.
            </p>
          </div>
        </div>
      </section>

      {/* Top Status & Profile Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-4">
            <div>
              <h2 className="title-1 text-[var(--color-ink)]">Profil Jasa &amp; Ketersediaan</h2>
              <p className="caption-2">
                Tarif mulai dari, estimasi hari, dan status kapasitas dipakai langsung dalam
                penyaringan SAW UMKM.
              </p>
            </div>
            <span className="px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4">
              Rating Histori: {kreator.ratingHistori.toFixed(1)} / 5.0
            </span>
          </div>

          {err && (
            <div role="alert" className="p-3 rounded-[8px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)] body-6 flex items-center gap-2">
              <WarningCircle size={18} weight="regular" aria-hidden="true" />
              <span>{err}</span>
            </div>
          )}
          {msg && (
            <div role="status" className="p-3 rounded-[8px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-ink)] body-6 flex items-center gap-2">
              <CheckCircle size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <span>{msg}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="kr-studio" label="Nama studio atau nama usaha kreatif" required>
                {(props) => (
                  <input
                    {...props}
                    value={namaStudio}
                    onChange={(e) => setNamaStudio(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
              <Field id="kr-kontak" label="Nomor WhatsApp aktif" required>
                {(props) => (
                  <input
                    {...props}
                    type="tel"
                    value={kontak}
                    onChange={(e) => setKontak(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="kr-kat" label="Kategori jasa utama" required>
                {(props) => (
                  <select
                    {...props}
                    value={kategoriId}
                    onChange={(e) => setKategoriId(e.target.value)}
                    className="input-field"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nama}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field id="kr-lok" label="Wilayah kecamatan" required>
                {(props) => (
                  <select
                    {...props}
                    value={lokasiId}
                    onChange={(e) => setLokasiId(e.target.value)}
                    className="input-field"
                  >
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nama}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="kr-harga" label="Tarif mulai dari (Rp)" required>
                {(props) => (
                  <input
                    {...props}
                    type="number"
                    min={10000}
                    value={hargaMulai}
                    onChange={(e) => setHargaMulai(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
              <Field id="kr-hari" label="Estimasi waktu pengerjaan (hari)" required>
                {(props) => (
                  <input
                    {...props}
                    type="number"
                    min={1}
                    max={60}
                    value={estimasiHari}
                    onChange={(e) => setEstimasiHari(e.target.value)}
                    className="input-field"
                  />
                )}
              </Field>
            </div>

            <Field id="kr-bio" label="Deskripsi singkat keahlian" required>
              {(props) => (
                <textarea
                  {...props}
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="input-field py-2.5 min-h-[84px]"
                />
              )}
            </Field>

            <label className="flex items-start gap-3 p-3.5 rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] cursor-pointer">
              <input
                type="checkbox"
                checked={kapasitasTersedia}
                onChange={(e) => setKapasitasTersedia(e.target.checked)}
                className="mt-1 h-5 w-5 accent-[var(--color-accent)]"
              />
              <div>
                <span className="body-4 text-[var(--color-ink)] block">
                  Kapasitas sedang tersedia untuk menerima pesanan baru
                </span>
                <span className="caption-4">
                  Jika dimatikan, akun Anda otomatis dilewati pada penyaringan permintaan baru tanpa
                  menurunkan skor rating Anda.
                </span>
              </div>
            </label>

            <div className="flex justify-end">
              <Button type="submit" variant="primary" loading={saving}>
                {saving ? "Menyimpan..." : "Simpan Profil Kreator"}
              </Button>
            </div>
          </form>
        </section>

        {/* Incoming Requests from UMKM */}
        <section className="lg:col-span-5 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-6 space-y-4">
          <div className="border-b border-[var(--color-rule)] pb-3">
            <h2 className="title-2 text-[var(--color-ink)]">
              Permintaan Jasa yang Memilih Anda ({requests.length})
            </h2>
            <p className="caption-2">
              Hubungi pemilik UMKM lewat WhatsApp untuk menyepakati detail dan pembayaran di luar
              platform.
            </p>
          </div>

          {requests.length === 0 ? (
            <p className="body-6 text-[var(--color-muted)] py-6">
              Belum ada permintaan jasa UMKM yang menunjuk studio Anda saat ini.
            </p>
          ) : (
            <ul className="space-y-3">
              {requests.map((req) => (
                <li
                  key={req.id}
                  className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="body-4 text-[var(--color-ink)]">{req.umkmNama}</span>
                    <span className="px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4">
                      {req.status}
                    </span>
                  </div>
                  <p className="body-6 text-[var(--color-ink-2)]">{req.deskripsi}</p>
                  <p className="caption-4 num">
                    Anggaran maks {formatRupiah(req.anggaranMaks)} / Tenggat {req.tenggatHari} hari /{" "}
                    {req.umkmLokasi}
                  </p>
                  <div className="pt-2">
                    <a
                      href={sanitizeContactHref(req.umkmKontak)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--secondary btn--sm"
                    >
                      <WhatsappLogo size={16} weight="regular" aria-hidden="true" />
                      <span>Hubungi Pemilik UMKM</span>
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Anonymous District Demand Opportunity Radar */}
      <section
        aria-labelledby="radar-peluang-heading"
        className="surface-card p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
          <div className="flex items-center gap-2">
            <Compass size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
            <h2 id="radar-peluang-heading" className="title-1 text-[var(--color-ink)]">
              Radar Permintaan Jasa per Kecamatan
            </h2>
          </div>
          <span className="caption-4">Agregat anonim kebutuhan UMKM aktif vs kreator tersedia</span>
        </div>

        {opportunityRadar.length === 0 ? (
          <p className="body-6 text-[var(--color-muted)]">
            Belum ada permintaan jasa terbuka di kecamatan sekitar saat ini. Pastikan status
            kapasitas tersedia aktif agar profil Anda langsung masuk daftar kandidat SAW.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {opportunityRadar.map((item) => {
              const highOpportunity = item.kreatorAktif === 0 || item.jumlahBrief > item.kreatorAktif;
              const mapsHref = buildGoogleMapsExternalUrl(
                resolveDistrictGeo(item.lokasiNama, "Kota Semarang").query
              );
              return (
                <div
                  key={`${item.lokasiId}-${item.kategoriJasa}`}
                  className="rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="body-4 text-[var(--color-ink)]">{item.kategoriJasa}</p>
                      {highOpportunity && (
                        <span className="shrink-0 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
                          Peluang Tinggi
                        </span>
                      )}
                    </div>
                    <p className="inline-flex items-center gap-1 caption-4 text-[var(--color-ink-2)]">
                      <MapPin size={13} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
                      <span>{item.lokasiNama}</span>
                    </p>
                    <div className="pt-2 border-t border-[var(--color-rule)] flex items-center justify-between caption-4 font-mono num">
                      <span className="text-[var(--color-ink)]">{item.jumlahBrief} brief aktif</span>
                      <span>{item.kreatorAktif} kreator siap</span>
                    </div>
                  </div>

                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] font-semibold hover:underline"
                  >
                    <span>Buka wilayah di Google Maps</span>
                    <ArrowUpRight size={13} weight="regular" aria-hidden="true" />
                  </a>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Portfolio Gallery & Add Form (FR-20) */}
      <section className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-6">
        <div className="border-b border-[var(--color-rule)] pb-4">
          <h2 className="title-1 text-[var(--color-ink)]">
            Galeri Portofolio Karya ({portofolio.length})
          </h2>
          <p className="body-6 text-[var(--color-ink-2)]">
            Karya di sini akan ditinjau UMKM untuk memberi nilai kesesuaian portofolio (1 sampai 5).
          </p>
        </div>

        <form onSubmit={handleAddPortfolio} className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field id="kr-karya-judul" label="Judul karya" required>
              {(props) => (
                <input
                  {...props}
                  value={judulKarya}
                  onChange={(e) => setJudulKarya(e.target.value)}
                  placeholder="Contoh: Foto Katalog Kopi Botol"
                  className="input-field"
                />
              )}
            </Field>
            <Field id="kr-karya-ringkas" label="Ringkasan singkat">
              {(props) => (
                <input
                  {...props}
                  value={ringkasanKarya}
                  onChange={(e) => setRingkasanKarya(e.target.value)}
                  placeholder="Hasil 10 foto resolusi siap unggah"
                  className="input-field"
                />
              )}
            </Field>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex-1">
              <ImageUploadInput
                id="kr-karya-img"
                label="Foto karya (pilih contoh atau unggah dari perangkat)"
                value={gambarKarya}
                onChange={setGambarKarya}
                presets={PORTFOLIO_IMAGE_PRESETS}
              />
            </div>
            <Button type="submit" variant="primary" loading={addingKarya} className="shrink-0">
              <Plus size={16} weight="regular" aria-hidden="true" />
              <span>Tambah Karya</span>
            </Button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {portofolio.map((item) => (
            <article
              key={item.id}
              className="rounded-[var(--radius-card)] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper)]"
            >
              <div className="relative aspect-[4/3] bg-[var(--color-paper-2)]">
                <Image
                  src={item.gambar}
                  alt={item.judul}
                  fill
                  sizes="(min-width: 768px) 32vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4 flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <h3 className="title-3 text-[var(--color-ink)]">{item.judul}</h3>
                  <p className="caption-2">{item.ringkasan}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePortfolio(item.id)}
                  aria-label={`Hapus karya ${item.judul}`}
                  className="btn btn--danger btn--sm hit-target shrink-0"
                >
                  <Trash size={15} weight="regular" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

