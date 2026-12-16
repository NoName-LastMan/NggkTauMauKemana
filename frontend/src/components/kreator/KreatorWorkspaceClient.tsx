"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Briefcase,
  CalendarCheck,
  CheckCircle,
  Compass,
  CurrencyCircleDollar,
  Eye,
  FileText,
  MapPin,
  Package,
  Palette,
  Plus,
  Star,
  Trash,
  TrendUp,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import {
  BentoCard,
  CircularFocusMeter,
  SparklineKpiCard,
} from "@/components/ui/BentoDashboardWidgets";
import { ImageUploadInput } from "@/components/ui/ImageUploadInput";
import { clientApiFetch } from "@/lib/client-api";
import { buildGoogleMapsExternalUrl, resolveDistrictGeo } from "@/lib/maps";
import { formatRupiah, sanitizeContactHref } from "@/lib/validators";
import { cn } from "@/lib/cn";
import type { ApiLayananKreator, ApiOpenBriefForKreator } from "@/lib/api-client";

export type KreatorStudioTab = "ringkasan" | "pesanan" | "bursa-brief" | "studio";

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
  openBriefs = [],
  layananList = [],
  peers = [],
  initialTab = "ringkasan",
}: {
  kreator: KreatorProfile;
  portofolio: PortofolioItem[];
  requests: IncomingRequest[];
  categories: SelectOption[];
  locations: SelectOption[];
  opportunityRadar?: OpportunityRadarItem[];
  history?: CreatorWorkHistory[];
  openBriefs?: ApiOpenBriefForKreator[];
  layananList?: ApiLayananKreator[];
  peers?: CreatorPeerBenchmark[];
  initialTab?: KreatorStudioTab;
}) {
  const router = useRouter();
  const prefersReduced = Boolean(useReducedMotion());
  const [activeTab, setActiveTab] = React.useState<KreatorStudioTab>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = React.useState<KreatorStudioTab>(initialTab);
  if (prevInitialTab !== initialTab) {
    setPrevInitialTab(initialTab);
    setActiveTab(initialTab);
  }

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

  // Paket Layanan (Gig) state
  const [judulLayanan, setJudulLayanan] = React.useState("");
  const [deliverablesLayanan, setDeliverablesLayanan] = React.useState("");
  const [hargaLayanan, setHargaLayanan] = React.useState(String(kreator.hargaMulai));
  const [hariLayanan, setHariLayanan] = React.useState(String(kreator.estimasiHari));
  const [addingLayanan, setAddingLayanan] = React.useState(false);

  // Proposal Penawaran ke Brief Terbuka state
  const [activeBidBriefId, setActiveBidBriefId] = React.useState<string | null>(null);
  const [bidHarga, setBidHarga] = React.useState(String(kreator.hargaMulai));
  const [bidHari, setBidHari] = React.useState(String(kreator.estimasiHari));
  const [bidPesan, setBidPesan] = React.useState("");
  const [sendingBid, setSendingBid] = React.useState(false);
  const [respondingBriefId, setRespondingBriefId] = React.useState<string | null>(null);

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

  async function handleAddLayanan(e: React.FormEvent) {
    e.preventDefault();
    if (judulLayanan.trim().length < 3 || Number(hargaLayanan) <= 0) return;
    setErr(null);
    setMsg(null);
    setAddingLayanan(true);
    try {
      await clientApiFetch(
        "/api/kreator/layanan",
        {
          method: "POST",
          body: JSON.stringify({
            judul: judulLayanan.trim(),
            deskripsi: `Paket layanan resmi dari ${namaStudio}.`,
            deliverables: deliverablesLayanan.trim() || "File siap unggah + 2x revisi minor",
            harga: Number(hargaLayanan),
            estimasiHari: Math.max(1, Number(hariLayanan) || 3),
            jumlahRevisi: 2,
          }),
        },
        "Gagal menambahkan paket layanan."
      );
      setJudulLayanan("");
      setDeliverablesLayanan("");
      setMsg("Paket layanan baru berhasil dipublikasikan ke direktori kreator.");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal menyimpan paket layanan.");
    } finally {
      setAddingLayanan(false);
    }
  }

  async function handleDeleteLayanan(id: string) {
    setErr(null);
    setMsg(null);
    try {
      await clientApiFetch(
        `/api/kreator/layanan/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Gagal menghapus paket layanan."
      );
      setMsg("Paket layanan berhasil dihapus.");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal menghapus paket layanan.");
    }
  }

  async function handleSendProposal(e: React.FormEvent, briefId: string) {
    e.preventDefault();
    if (bidPesan.trim().length < 5 || Number(bidHarga) <= 0) return;
    setErr(null);
    setMsg(null);
    setSendingBid(true);
    try {
      await clientApiFetch(
        "/api/kreator/penawaran",
        {
          method: "POST",
          body: JSON.stringify({
            permintaanId: briefId,
            hargaTawaran: Number(bidHarga),
            estimasiHari: Math.max(1, Number(bidHari) || 3),
            pesanProposal: bidPesan.trim(),
          }),
        },
        "Gagal mengirim penawaran ke UMKM."
      );
      setActiveBidBriefId(null);
      setBidPesan("");
      setMsg("Proposal penawaran berhasil dikirim ke pemilik UMKM.");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal mengirim proposal penawaran.");
    } finally {
      setSendingBid(false);
    }
  }

  async function handleRespondBrief(briefId: string, aksi: "TERIMA" | "TOLAK") {
    setErr(null);
    setMsg(null);
    setRespondingBriefId(briefId);
    try {
      await clientApiFetch(
        `/api/kreator/permintaan/${encodeURIComponent(briefId)}/tanggapan`,
        {
          method: "PATCH",
          body: JSON.stringify({ aksi }),
        },
        "Gagal memperbarui tanggapan brief."
      );
      setMsg(
        aksi === "TERIMA"
          ? "Penunjukan dikonfirmasi. Silakan lanjutkan koordinasi pengerjaan via WhatsApp."
          : "Penunjukan dikembalikan ke bursa terbuka agar UMKM dapat memilih kandidat lain."
      );
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Gagal mengirim tanggapan brief.");
    } finally {
      setRespondingBriefId(null);
    }
  }

  const tabs: Array<{
    id: KreatorStudioTab;
    label: string;
    badge?: number;
    icon: React.ElementType;
  }> = [
    { id: "ringkasan", label: "Ringkasan & SAW", icon: TrendUp },
    { id: "pesanan", label: "Pesanan Masuk", badge: requests.length, icon: Briefcase },
    { id: "bursa-brief", label: "Bursa Brief UMKM", badge: openBriefs.length, icon: FileText },
    {
      id: "studio",
      label: "Paket & Portofolio",
      badge: layananList.length + portofolio.length,
      icon: Palette,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Shared Studio Tab Switcher + Public Studio Link */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="scroll-tabs-row">
          <div
            role="tablist"
            aria-label="Navigasi kerja studio kreator"
            className="inline-flex min-w-full sm:min-w-0 items-center gap-1 p-1.5 rounded-2xl border border-[var(--color-rule)] bg-[var(--color-paper-2)]"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors",
                    active
                      ? "text-[var(--color-accent-ink)]"
                      : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReduced ? undefined : "kreator-studio-tab"}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[var(--color-accent)] shadow-[var(--shadow-btn-primary)]"
                    />
                  )}
                  <Icon
                    size={16}
                    weight={active ? "fill" : "duotone"}
                    className="relative z-10"
                    aria-hidden="true"
                  />
                  <span className="relative z-10">{tab.label}</span>
                  {typeof tab.badge === "number" && (
                    <span
                      className={cn(
                        "relative z-10 px-1.5 py-0.5 rounded-full font-mono text-[11px] font-bold num",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[var(--color-paper-elevated)] text-[var(--color-ink-2)] border border-[var(--color-rule)]"
                      )}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <Link
          href={`/kreator-lokal/${kreator.id}`}
          className="btn btn--secondary btn--sm shrink-0 no-underline self-start lg:self-auto"
        >
          <Eye size={16} weight="regular" aria-hidden="true" />
          <span>Lihat Halaman Publik Studio</span>
        </Link>
      </div>

      {/* Global Feedback Banners */}
      {err && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)] body-6 flex items-center gap-2"
        >
          <WarningCircle size={18} weight="regular" aria-hidden="true" />
          <span>{err}</span>
        </div>
      )}
      {msg && (
        <div
          role="status"
          className="p-3.5 rounded-xl border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-ink)] body-6 flex items-center gap-2"
        >
          <CheckCircle size={18} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
          <span>{msg}</span>
        </div>
      )}

      {/* Focused 4-Tab Panel Container */}
      <AnimatePresence mode="wait" initial={false}>
        {activeTab === "ringkasan" && (
          <motion.div
            key="ringkasan"
            initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {/* 4 Sparkline KPI Cards */}
            <section
              aria-label="Statistik studio kreator"
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
            >
              <SparklineKpiCard
                label="Brief Masuk Aktif"
                value={requests.length}
                trendLabel="Permintaan UMKM Semarang"
                icon={<Briefcase size={18} weight="duotone" />}
                series={[1, 2, 1, 3, Math.max(2, requests.length), Math.max(3, requests.length + 1)]}
                accent="cobalt"
              />
              <SparklineKpiCard
                label="Ketepatan Proyek"
                value={`${onTimePct}%`}
                trendLabel={`${completedHistory.length} proyek selesai`}
                icon={<CheckCircle size={18} weight="duotone" />}
                series={[88, 92, 94, 95, Math.max(90, onTimePct - 2), onTimePct]}
                accent="emerald"
              />
              <SparklineKpiCard
                label="Rating Histori UMKM"
                value={`${kreator.ratingHistori.toFixed(1)} / 5`}
                trendLabel={`Top ${ratingRank} ${activeCategoryName}`}
                icon={<Star size={18} weight="duotone" />}
                series={[4.4, 4.5, 4.6, 4.7, 4.8, kreator.ratingHistori]}
                accent="iris"
              />
              <SparklineKpiCard
                label="Estimasi Nilai Proyek"
                value={formatRupiah(estMonthlyValue)}
                trendLabel="0% komisi platform"
                icon={<CurrencyCircleDollar size={18} weight="duotone" />}
                series={[1, 2, 2, 3, 4, 5]}
                accent="rose"
              />
            </section>

            {/* SAW Competitiveness Intelligence Card + Slot Toggle */}
            <BentoCard
              as="section"
              aria-labelledby="daya-saing-saw-heading"
              className="p-5 sm:p-6 space-y-5"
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

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-4">
                  <CircularFocusMeter
                    percent={onTimePct}
                    label="Indeks Reputasi Studio"
                    sublabel={`Top ${ratingRank} kategori ${activeCategoryName} dengan rating ${kreator.ratingHistori.toFixed(1)} / 5.0.`}
                  />
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1.5">
                    <p className="caption-4 text-[var(--color-accent)] font-semibold">Daya Saing Tarif</p>
                    <p className="body-4 text-[var(--color-ink)]">
                      {rateDiffPct >= 0
                        ? `${rateDiffPct}% lebih hemat dari rerata`
                        : `${Math.abs(rateDiffPct)}% di atas rerata kategori`}
                    </p>
                    <p className="caption-2">
                      Tarif Anda <strong className="num">{formatRupiah(currentRate)}</strong> dibanding
                      rerata {activeCategoryName}{" "}
                      <strong className="num">{formatRupiah(avgCategoryRate)}</strong>.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1.5">
                    <p className="caption-4 text-[var(--color-success)] font-semibold">Peringkat Reputasi</p>
                    <p className="body-4 text-[var(--color-ink)]">
                      Top {ratingRank} dari {Math.max(1, sameCategoryPeers.length)} kreator sejenis
                    </p>
                    <p className="caption-2">
                      Rating histori <strong className="num">{kreator.ratingHistori.toFixed(1)}</strong>{" "}
                      menjadi bobot penting saat UMKM mencari mitra jangka panjang.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-1.5">
                    <p className="caption-4 text-[var(--color-accent)] font-semibold">Saran Percepatan</p>
                    <p className="body-4 text-[var(--color-ink)]">
                      {!kapasitasTersedia
                        ? "Aktifkan slot agar muncul di SAW"
                        : currentDays <= avgCategoryDays
                        ? `Estimasi ${currentDays} hari sudah kompetitif`
                        : `Pertimbangkan estimasi di bawah ${Math.ceil(avgCategoryDays)} hari`}
                    </p>
                    <p className="caption-2">
                      Rerata estimasi pengerjaan kategori ini adalah{" "}
                      <strong className="num">{avgCategoryDays} hari</strong> kerja.
                    </p>
                  </div>
                </div>
              </div>
            </BentoCard>

            {/* District Demand Opportunity Radar */}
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
                <span className="caption-4">Agregat kebutuhan UMKM aktif vs kreator tersedia</span>
              </div>

              {opportunityRadar.length === 0 ? (
                <p className="body-6 text-[var(--color-muted)]">
                  Belum ada permintaan jasa terbuka di kecamatan sekitar saat ini. Pastikan status
                  kapasitas tersedia aktif agar profil Anda langsung masuk daftar kandidat SAW.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {opportunityRadar.map((item) => {
                    const highOpportunity =
                      item.kreatorAktif === 0 || item.jumlahBrief > item.kreatorAktif;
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
          </motion.div>
        )}

        {activeTab === "pesanan" && (
          <motion.div
            key="pesanan"
            initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            <BentoCard as="section" className="lg:col-span-8 p-6 space-y-4">
              <div className="border-b border-[var(--color-rule)] pb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="title-1 text-[var(--color-ink)]">
                    Permintaan Jasa yang Memilih Anda ({requests.length})
                  </h2>
                  <p className="caption-2">
                    Konfirmasi penerimaan atau hubungi pemilik UMKM langsung via WhatsApp (0% komisi).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("bursa-brief")}
                  className="caption-4 font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
                >
                  Cari Brief Terbuka →
                </button>
              </div>

              {requests.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <p className="body-5 text-[var(--color-muted)]">
                    Belum ada permintaan jasa UMKM yang menunjuk studio Anda secara langsung.
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveTab("bursa-brief")}
                  >
                    Jelajahi Bursa Brief Terbuka
                  </Button>
                </div>
              ) : (
                <ul className="space-y-3.5">
                  {requests.map((req) => (
                    <li
                      key={req.id}
                      className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="body-4 font-bold text-[var(--color-ink)]">{req.umkmNama}</span>
                          <span className="ml-2 caption-4 text-[var(--color-muted)]">
                            {req.kategoriJasa}
                          </span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
                          {req.status}
                        </span>
                      </div>
                      <p className="body-6 text-[var(--color-ink-2)]">{req.deskripsi}</p>
                      <p className="caption-4 font-mono num">
                        Anggaran maks {formatRupiah(req.anggaranMaks)} · Tenggat {req.tenggatHari}{" "}
                        hari · {req.umkmLokasi}
                      </p>
                      <div className="pt-2 border-t border-[var(--color-rule)] flex flex-wrap items-center gap-2">
                        <a
                          href={sanitizeContactHref(req.umkmKontak)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn--secondary btn--sm no-underline"
                        >
                          <WhatsappLogo size={16} weight="fill" className="text-[var(--color-success)]" aria-hidden="true" />
                          <span>Hubungi Pemilik UMKM</span>
                        </a>
                        {req.status === "DIPILIH" && (
                          <>
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              loading={respondingBriefId === req.id}
                              onClick={() => handleRespondBrief(req.id, "TERIMA")}
                            >
                              Konfirmasi Terima
                            </Button>
                            <Button
                              type="button"
                              variant="quiet"
                              size="sm"
                              disabled={respondingBriefId === req.id}
                              onClick={() => handleRespondBrief(req.id, "TOLAK")}
                            >
                              Kembalikan ke Bursa
                            </Button>
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </BentoCard>

            <BentoCard as="section" className="lg:col-span-4 p-6 space-y-4">
              <div className="border-b border-[var(--color-rule)] pb-3">
                <h2 className="title-2 text-[var(--color-ink)]">
                  Riwayat Proyek &amp; Ulasan ({history.length})
                </h2>
                <p className="caption-2">Rekam jejak kerja sama tercatat dengan UMKM.</p>
              </div>

              {history.length === 0 ? (
                <p className="body-6 text-[var(--color-muted)]">
                  Riwayat penilaian akan muncul setelah kolaborasi ditandai selesai oleh UMKM.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--color-rule)]">
                  {history.map((h) => (
                    <li key={h.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full caption-4 font-bold",
                            h.selesai
                              ? "bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                              : "bg-[var(--color-error-subtle)] text-[var(--color-error)]"
                          )}
                        >
                          {h.selesai ? "Selesai" : "Batal"}
                        </span>
                        {h.selesai && (
                          <span className="inline-flex items-center gap-1 caption-4 font-mono font-bold num text-[var(--color-amber)]">
                            <Star size={12} weight="fill" aria-hidden="true" />
                            {h.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <p className="caption-2 text-[var(--color-ink-2)]">
                        {h.catatan || "Proyek tercatat tanpa catatan tambahan."}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </BentoCard>
          </motion.div>
        )}

        {activeTab === "bursa-brief" && (
          <motion.div
            key="bursa-brief"
            initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <BentoCard as="section" className="p-6 space-y-5">
              <div className="border-b border-[var(--color-rule)] pb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="title-1 text-[var(--color-ink)]">
                    Bursa Brief Terbuka UMKM ({openBriefs.length})
                  </h2>
                  <p className="caption-2">
                    Kirim proposal tarif &amp; estimasi waktu pengerjaan langsung ke kebutuhan UMKM
                    yang masih terbuka.
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
                  0% Komisi · Langsung ke Pemilik
                </span>
              </div>

              {openBriefs.length === 0 ? (
                <p className="body-6 text-[var(--color-muted)] py-6 text-center">
                  Saat ini seluruh brief UMKM sudah menunjuk mitra kreator. Pantau terus atau
                  pastikan paket layanan di tab Paket &amp; Portofolio sudah menarik.
                </p>
              ) : (
                <ul className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {openBriefs.map((b) => (
                    <li
                      key={b.id}
                      className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 sm:p-5 space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="body-4 font-bold text-[var(--color-ink)]">
                              {b.kategoriJasa} · {b.umkm?.namaUsaha || "UMKM Lokal"}
                            </p>
                            <p className="caption-4 font-mono num">
                              Anggaran maks {formatRupiah(b.anggaranMaks)} · Tenggat {b.tenggatHari}{" "}
                              hari
                            </p>
                          </div>
                          {b.sudahMenawar ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-success-subtle)] text-[var(--color-success)] caption-4 font-semibold">
                              Sudah Menawar ({b.statusPenawaran || "MENUNGGU"})
                            </span>
                          ) : (
                            <Button
                              type="button"
                              variant={activeBidBriefId === b.id ? "quiet" : "primary"}
                              size="sm"
                              onClick={() =>
                                setActiveBidBriefId((prev) => (prev === b.id ? null : b.id))
                              }
                            >
                              {activeBidBriefId === b.id ? "Tutup Form" : "Kirim Proposal"}
                            </Button>
                          )}
                        </div>
                        <p className="body-6 text-[var(--color-ink-2)]">{b.deskripsi}</p>
                      </div>

                      {activeBidBriefId === b.id && !b.sudahMenawar && (
                        <form
                          onSubmit={(e) => handleSendProposal(e, b.id)}
                          className="pt-3 border-t border-[var(--color-rule)] space-y-3"
                        >
                          <div className="grid grid-cols-2 gap-3">
                            <Field id={`bid-harga-${b.id}`} label="Harga tawaran (Rp)" required>
                              {(props) => (
                                <input
                                  {...props}
                                  type="number"
                                  min={10000}
                                  value={bidHarga}
                                  onChange={(e) => setBidHarga(e.target.value)}
                                  className="input-field"
                                />
                              )}
                            </Field>
                            <Field id={`bid-hari-${b.id}`} label="Estimasi selesai (hari)" required>
                              {(props) => (
                                <input
                                  {...props}
                                  type="number"
                                  min={1}
                                  max={60}
                                  value={bidHari}
                                  onChange={(e) => setBidHari(e.target.value)}
                                  className="input-field"
                                />
                              )}
                            </Field>
                          </div>
                          <Field id={`bid-pesan-${b.id}`} label="Pesan singkat proposal" required>
                            {(props) => (
                              <input
                                {...props}
                                value={bidPesan}
                                onChange={(e) => setBidPesan(e.target.value)}
                                placeholder="Contoh: Siap sesi foto studio minggu ini + 10 file HD..."
                                className="input-field"
                              />
                            )}
                          </Field>
                          <div className="flex justify-end">
                            <Button type="submit" variant="primary" size="sm" loading={sendingBid}>
                              Kirim Penawaran ke UMKM
                            </Button>
                          </div>
                        </form>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </BentoCard>
          </motion.div>
        )}

        {activeTab === "studio" && (
          <motion.div
            key="studio"
            initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {/* Row 1: Paket Layanan + Profil Studio */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <BentoCard as="section" className="lg:col-span-5 p-6 space-y-4">
                <div className="border-b border-[var(--color-rule)] pb-3 flex items-center gap-2">
                  <Package size={18} weight="duotone" className="text-[var(--color-accent)]" aria-hidden="true" />
                  <div>
                    <h2 className="title-2 text-[var(--color-ink)]">
                      Paket Layanan Siap Pesan ({layananList.length})
                    </h2>
                    <p className="caption-2">Tampil langsung di halaman publik studio Anda.</p>
                  </div>
                </div>

                <form onSubmit={handleAddLayanan} className="space-y-3">
                  <Field id="lay-judul" label="Nama paket jasa" required>
                    {(props) => (
                      <input
                        {...props}
                        value={judulLayanan}
                        onChange={(e) => setJudulLayanan(e.target.value)}
                        placeholder="Contoh: Paket 10 Foto Menu Kuliner"
                        className="input-field"
                      />
                    )}
                  </Field>
                  <Field id="lay-deliv" label="Hasil yang diterima UMKM (deliverables)">
                    {(props) => (
                      <input
                        {...props}
                        value={deliverablesLayanan}
                        onChange={(e) => setDeliverablesLayanan(e.target.value)}
                        placeholder="10 foto HD, koreksi warna, 2x revisi"
                        className="input-field"
                      />
                    )}
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field id="lay-harga" label="Harga paket (Rp)" required>
                      {(props) => (
                        <input
                          {...props}
                          type="number"
                          min={10000}
                          value={hargaLayanan}
                          onChange={(e) => setHargaLayanan(e.target.value)}
                          className="input-field"
                        />
                      )}
                    </Field>
                    <Field id="lay-hari" label="Pengerjaan (hari)" required>
                      {(props) => (
                        <input
                          {...props}
                          type="number"
                          min={1}
                          max={60}
                          value={hariLayanan}
                          onChange={(e) => setHariLayanan(e.target.value)}
                          className="input-field"
                        />
                      )}
                    </Field>
                  </div>
                  <Button type="submit" variant="primary" size="sm" loading={addingLayanan} className="w-full">
                    <Plus size={15} weight="bold" aria-hidden="true" />
                    <span>Publikasikan Paket Layanan</span>
                  </Button>
                </form>

                {layananList.length > 0 && (
                  <ul className="divide-y divide-[var(--color-rule)] pt-2">
                    {layananList.map((lay) => (
                      <li key={lay.id} className="py-2.5 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="body-5 font-semibold text-[var(--color-ink)] truncate">
                            {lay.judul}
                          </p>
                          <p className="caption-4 font-mono num">
                            {formatRupiah(lay.harga)} · {lay.estimasiHari} hari
                          </p>
                          <p className="caption-4 truncate">{lay.deliverables}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteLayanan(lay.id)}
                          aria-label={`Hapus paket ${lay.judul}`}
                          className="btn btn--danger btn--sm shrink-0"
                        >
                          <Trash size={14} weight="regular" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </BentoCard>

              <section className="lg:col-span-7 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-4">
                  <div>
                    <h2 className="title-1 text-[var(--color-ink)]">Profil Jasa &amp; Ketersediaan</h2>
                    <p className="caption-2">
                      Tarif mulai, estimasi hari, dan status kapasitas dipakai langsung dalam
                      penyaringan SAW UMKM.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
                    Rating: {kreator.ratingHistori.toFixed(1)} / 5.0
                  </span>
                </div>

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
                        Jika dimatikan, akun Anda otomatis dilewati pada penyaringan permintaan
                        baru tanpa menurunkan skor rating Anda.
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
            </div>

            {/* Row 2: Galeri Portofolio Karya */}
            <section className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-6 space-y-6">
              <div className="border-b border-[var(--color-rule)] pb-4">
                <h2 className="title-1 text-[var(--color-ink)]">
                  Galeri Portofolio Karya ({portofolio.length})
                </h2>
                <p className="body-6 text-[var(--color-ink-2)]">
                  Karya di sini akan ditinjau UMKM untuk memberi nilai kesesuaian portofolio (1
                  sampai 5).
                </p>
              </div>

              <form
                onSubmit={handleAddPortfolio}
                className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 space-y-4"
              >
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
                        unoptimized={item.gambar.startsWith("/uploads/")}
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
