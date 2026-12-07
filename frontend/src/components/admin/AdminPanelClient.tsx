"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  CheckCircle,
  Clock,
  WarningCircle,
  ShieldCheck,
  Storefront,
  Palette,
  Package,
  MapPin,
  Tag,
  Trash,
  ArrowUpRight,
  Plus,
  Eye,
  ChartBar,
  ClockCounterClockwise,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { DialogModal } from "@/components/ui/DialogModal";
import { EmptyState } from "@/components/ui/StateViews";
import {
  BentoCard,
  SmoothSplineAreaChart,
  SparklineKpiCard,
} from "@/components/ui/BentoDashboardWidgets";
import { clientApiFetch } from "@/lib/client-api";
import { buildGoogleMapsExternalUrl, resolveDistrictGeo } from "@/lib/maps";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

export type VerificationStatus = "MENUNGGU" | "TERVERIFIKASI" | "DITOLAK";

export interface AdminUmkmItem {
  id: string;
  slug: string;
  namaUsaha: string;
  namaPemilik: string;
  email: string;
  deskripsi: string;
  kategoriNama: string;
  lokasiNama: string;
  jamBuka?: string;
  kontak: string;
  fotoSampul: string;
  statusVerifikasi: VerificationStatus;
  catatanAdmin: string | null;
  jumlahProduk: number;
  hargaMulai?: number | null;
}

export interface AdminKreatorItem {
  id: string;
  namaStudio: string;
  namaPemilik: string;
  email: string;
  bio: string;
  kategoriNama: string;
  lokasiNama: string;
  hargaMulai: number;
  estimasiHari: number;
  kontak: string;
  statusVerifikasi: VerificationStatus;
  catatanAdmin: string | null;
  jumlahPortofolio: number;
}

export interface AdminProdukItem {
  id: string;
  nama: string;
  harga: number;
  tersedia: boolean;
  umkmNama: string;
  umkmSlug: string;
  umkmStatus: VerificationStatus;
}

export interface AdminKategoriItem {
  id: string;
  nama: string;
  slug: string;
  untuk: "UMKM" | "KREATOR";
  terpakaiCount: number;
}

export interface AdminLokasiItem {
  id: string;
  nama: string;
  kota: string;
  terpakaiCount: number;
}

interface AdminPanelClientProps {
  umkmList: AdminUmkmItem[];
  kreatorList: AdminKreatorItem[];
  produkList: AdminProdukItem[];
  kategoriList: AdminKategoriItem[];
  lokasiList: AdminLokasiItem[];
}

type AdminTab = "verifikasi" | "moderasi" | "master";

function StatusBadge({ status }: { status: VerificationStatus }) {
  if (status === "TERVERIFIKASI") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[var(--radius-pill)] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] caption-4 text-[var(--color-accent)]">
        <CheckCircle size={14} weight="fill" aria-hidden="true" />
        <span>Terverifikasi</span>
      </span>
    );
  }
  if (status === "DITOLAK") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[var(--radius-pill)] border border-[var(--color-error)] bg-[var(--color-error-subtle)] caption-4 text-[var(--color-error)]">
        <WarningCircle size={14} weight="regular" aria-hidden="true" />
        <span>Ditolak</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[var(--radius-pill)] border border-[var(--color-amber)] bg-[var(--color-amber-subtle)] caption-4 text-[var(--color-ink)]">
      <Clock size={14} weight="regular" aria-hidden="true" />
      <span>Menunggu Kurasi</span>
    </span>
  );
}

export function AdminPanelClient({
  umkmList,
  kreatorList,
  produkList,
  kategoriList,
  lokasiList,
}: AdminPanelClientProps) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [activeTab, setActiveTab] = React.useState<AdminTab>("verifikasi");
  const [statusFilter, setStatusFilter] = React.useState<VerificationStatus | "SEMUA">("SEMUA");
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busyKey, setBusyKey] = React.useState<string | null>(null);

  // Modal penolakan / catatan kurasi
  const [rejectTarget, setRejectTarget] = React.useState<{
    target: "UMKM" | "KREATOR";
    id: string;
    label: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = React.useState("");
  const [rejectError, setRejectError] = React.useState<string | undefined>();

  // Moderasi produk search
  const [produkQuery, setProdukQuery] = React.useState("");

  // Master data forms
  const [katNama, setKatNama] = React.useState("");
  const [katUntuk, setKatUntuk] = React.useState<"UMKM" | "KREATOR">("UMKM");
  const [lokNama, setLokNama] = React.useState("");
  const [lokKota, setLokKota] = React.useState("Semarang");

  // Live card preview toggle & session moderation activity log
  const [previewIds, setPreviewIds] = React.useState<Record<string, boolean>>({});
  const [auditEntries, setAuditEntries] = React.useState<
    Array<{ id: string; waktu: string; ringkasan: string }>
  >([]);

  const pendingUmkmCount = umkmList.filter((u) => u.statusVerifikasi === "MENUNGGU").length;
  const pendingKreatorCount = kreatorList.filter((k) => k.statusVerifikasi === "MENUNGGU").length;
  const pendingCount = pendingUmkmCount + pendingKreatorCount;

  // District Ecosystem Gap Summary (UMKM vs Kreator per Kecamatan)
  const districtGaps = React.useMemo(() => {
    return lokasiList.map((loc) => {
      const umkmVerified = umkmList.filter(
        (u) => u.lokasiNama === loc.nama && u.statusVerifikasi === "TERVERIFIKASI"
      ).length;
      const kreatorVerified = kreatorList.filter(
        (k) => k.lokasiNama === loc.nama && k.statusVerifikasi === "TERVERIFIKASI"
      ).length;
      const ratioGap = umkmVerified > 0 && kreatorVerified < Math.ceil(umkmVerified / 2);
      return {
        id: loc.id,
        nama: loc.nama,
        kota: loc.kota,
        umkmVerified,
        kreatorVerified,
        ratioGap,
      };
    });
  }, [lokasiList, umkmList, kreatorList]);

  function pushAuditEntry(ringkasan: string) {
    const waktu = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setAuditEntries((prev) => [{ id: `aud-${Date.now()}`, waktu, ringkasan }, ...prev].slice(0, 6));
  }

  async function updateVerifikasi(
    target: "UMKM" | "KREATOR",
    id: string,
    status: VerificationStatus,
    catatanAdmin?: string
  ) {
    setFeedback(null);
    setBusyKey(`${target}-${id}`);
    try {
      await clientApiFetch(
        "/api/admin/verifikasi",
        {
          method: "PATCH",
          body: JSON.stringify({ target, id, status, catatanAdmin }),
        },
        "Gagal memperbarui status verifikasi."
      );
      const targetLabel =
        target === "UMKM"
          ? umkmList.find((u) => u.id === id)?.namaUsaha || "UMKM"
          : kreatorList.find((k) => k.id === id)?.namaStudio || "Kreator";
      pushAuditEntry(`${target} "${targetLabel}" diubah menjadi ${status}`);
      setFeedback({
        type: "ok",
        text: `Status ${target === "UMKM" ? "UMKM" : "Kreator"} berhasil diperbarui menjadi ${status}.`,
      });
      router.refresh();
      return true;
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gangguan koneksi saat memperbarui kurasi.",
      });
      return false;
    } finally {
      setBusyKey(null);
    }
  }

  async function handleConfirmReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 6) {
      setRejectError("Masukkan catatan alasan penolakan minimal 6 karakter agar pemohon dapat memperbaiki.");
      return;
    }
    setRejectError(undefined);
    const ok = await updateVerifikasi(rejectTarget.target, rejectTarget.id, "DITOLAK", rejectReason.trim());
    if (ok) {
      setRejectTarget(null);
      setRejectReason("");
    }
  }

  async function handleModerasiProduk(id: string, aksi: "TOGGLE" | "HAPUS", tersedia?: boolean) {
    setFeedback(null);
    setBusyKey(`PRODUK-${id}`);
    try {
      await clientApiFetch(
        "/api/admin/verifikasi",
        {
          method: "PATCH",
          body: JSON.stringify({ target: "PRODUK", id, aksi, tersedia }),
        },
        "Gagal memproses moderasi produk."
      );
      setFeedback({
        type: "ok",
        text: aksi === "HAPUS" ? "Produk dihapus dari katalog." : "Visibilitas produk diperbarui.",
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gangguan koneksi saat moderasi produk.",
      });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleCreateKategori(e: React.FormEvent) {
    e.preventDefault();
    if (katNama.trim().length < 2) return;
    setFeedback(null);
    setBusyKey("NEW-KATEGORI");
    try {
      await clientApiFetch(
        "/api/admin/master",
        {
          method: "POST",
          body: JSON.stringify({ type: "KATEGORI", nama: katNama.trim(), untuk: katUntuk }),
        },
        "Gagal menambah kategori."
      );
      setKatNama("");
      setFeedback({ type: "ok", text: "Kategori baru berhasil ditambahkan." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menambah kategori.",
      });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleCreateLokasi(e: React.FormEvent) {
    e.preventDefault();
    if (lokNama.trim().length < 2 || lokKota.trim().length < 2) return;
    setFeedback(null);
    setBusyKey("NEW-LOKASI");
    try {
      await clientApiFetch(
        "/api/admin/master",
        {
          method: "POST",
          body: JSON.stringify({ type: "LOKASI", nama: lokNama.trim(), kota: lokKota.trim() }),
        },
        "Gagal menambah wilayah."
      );
      setLokNama("");
      setFeedback({ type: "ok", text: "Wilayah lokasi baru berhasil ditambahkan." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menambah wilayah.",
      });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDeleteMaster(type: "KATEGORI" | "LOKASI", id: string) {
    setFeedback(null);
    setBusyKey(`DEL-${type}-${id}`);
    try {
      await clientApiFetch(
        `/api/admin/master?type=${type}&id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Data master belum bisa dihapus."
      );
      setFeedback({ type: "ok", text: "Data master berhasil dihapus." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Data master belum bisa dihapus.",
      });
    } finally {
      setBusyKey(null);
    }
  }

  const filteredUmkm = umkmList.filter((u) =>
    statusFilter === "SEMUA" ? true : u.statusVerifikasi === statusFilter
  );
  const filteredKreator = kreatorList.filter((k) =>
    statusFilter === "SEMUA" ? true : k.statusVerifikasi === statusFilter
  );
  const filteredProduk = produkList.filter((p) => {
    const q = produkQuery.trim().toLowerCase();
    if (!q) return true;
    return p.nama.toLowerCase().includes(q) || p.umkmNama.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Governance Boundary Banner & Executive Report Shortcut */}
      <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="body-4 text-[var(--color-ink)]">Tata Kelola Platform Tanpa Intervensi Bisnis</p>
            <p className="caption-2">
              {pendingUmkmCount} UMKM dan {pendingKreatorCount} kreator menunggu kurasi hari ini.
              Admin menjaga keaslian etalase sementara keputusan pemilihan mitra tetap milik UMKM.
            </p>
          </div>
        </div>
        <Link href="/dampak" className="btn btn--secondary btn--sm shrink-0">
          <ChartBar size={15} weight="regular" aria-hidden="true" />
          <span>Laporan Eksekutif SDG 8</span>
          <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
        </Link>
      </div>

      {/* 4 Nexora-Style Self-Drawing Sparkline KPI Cards */}
      <section
        aria-label="Ringkasan antrean admin"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <SparklineKpiCard
          label="Menunggu Verifikasi"
          value={pendingCount}
          trendLabel={`${pendingUmkmCount} UMKM & ${pendingKreatorCount} Kreator`}
          icon={<Clock size={18} weight="duotone" />}
          series={[4, 3, 5, 3, 2, Math.max(1, pendingCount)]}
          accent="rose"
        />
        <SparklineKpiCard
          label="Total UMKM Terdaftar"
          value={umkmList.length}
          trendLabel={`${umkmList.filter((u) => u.statusVerifikasi === "TERVERIFIKASI").length} aktif di etalase`}
          icon={<Storefront size={18} weight="duotone" />}
          series={[12, 14, 16, 18, 20, Math.max(1, umkmList.length)]}
          accent="cobalt"
        />
        <SparklineKpiCard
          label="Total Kreator Terdaftar"
          value={kreatorList.length}
          trendLabel={`${kreatorList.filter((k) => k.statusVerifikasi === "TERVERIFIKASI").length} aktif di bursa SAW`}
          icon={<Palette size={18} weight="duotone" />}
          series={[5, 6, 7, 8, 9, Math.max(1, kreatorList.length)]}
          accent="iris"
        />
        <SparklineKpiCard
          label="Produk Dalam Katalog"
          value={produkList.length}
          trendLabel={`${kategoriList.length} kategori & ${lokasiList.length} wilayah`}
          icon={<Package size={18} weight="duotone" />}
          series={[24, 30, 36, 42, 48, Math.max(1, produkList.length)]}
          accent="emerald"
        />
      </section>

      {/* Smooth Spline Ecosystem Chart + Session Moderation Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          {districtGaps.length >= 2 && (
            <SmoothSplineAreaChart
              title="Sebaran Ekosistem UMKM vs Kreator per Kecamatan"
              subtitle="Perbandingan kepadatan gerai UMKM aktif dan kreator pendukung di wilayah Semarang."
              primaryLabel="UMKM Aktif"
              secondaryLabel="Kreator Siap"
              data={districtGaps.slice(0, 8).map((d) => ({
                label: d.nama.replace("Semarang ", "Smg "),
                primary: d.umkmVerified,
                secondary: d.kreatorVerified,
                extra: d.ratioGap ? "Minim Kreator" : "Seimbang",
              }))}
            />
          )}

          <BentoCard
            as="section"
            aria-labelledby="kesenjangan-kecamatan-heading"
            className="p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
              <div className="flex items-center gap-2">
                <MapPin size={18} weight="duotone" aria-hidden="true" className="text-[var(--color-accent)]" />
                <h2 id="kesenjangan-kecamatan-heading" className="title-2 text-[var(--color-ink)]">
                  Kesenjangan Ekosistem per Kecamatan
                </h2>
              </div>
              <span className="caption-4">Perbandingan UMKM aktif vs kreator pendukung</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {districtGaps.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="body-5 font-semibold text-[var(--color-ink)]">{d.nama}</p>
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-[var(--radius-pill)] caption-4 shrink-0",
                        d.ratioGap
                          ? "bg-[var(--color-amber-subtle)] text-[var(--color-amber)] font-semibold"
                          : "bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                      )}
                    >
                      {d.ratioGap ? "Minim Kreator" : "Seimbang"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between caption-4 font-mono num">
                    <span>{d.umkmVerified} UMKM aktif</span>
                    <span>{d.kreatorVerified} Kreator</span>
                  </div>
                  <a
                    href={buildGoogleMapsExternalUrl(resolveDistrictGeo(d.nama, d.kota).query)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] hover:underline"
                  >
                    <span>Cek wilayah di Maps</span>
                    <ArrowUpRight size={12} weight="regular" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </BentoCard>
        </div>

        <BentoCard
          as="section"
          aria-labelledby="log-moderasi-heading"
          className="lg:col-span-4 p-5 space-y-3 h-fit"
        >
          <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
            <ClockCounterClockwise size={18} weight="duotone" aria-hidden="true" className="text-[var(--color-accent)]" />
            <h2 id="log-moderasi-heading" className="title-2 text-[var(--color-ink)]">
              Log Aktivitas Kurasi
            </h2>
          </div>

          {auditEntries.length === 0 ? (
            <p className="caption-2 text-[var(--color-muted)] py-3">
              Keputusan verifikasi dan moderasi yang Anda lakukan pada sesi ini akan tercatat
              otomatis di sini.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-rule)]">
              {auditEntries.map((entry) => (
                <li key={entry.id} className="py-2.5 space-y-0.5">
                  <p className="caption-4 font-mono text-[var(--color-accent)]">{entry.waktu} WIB</p>
                  <p className="caption-2 text-[var(--color-ink)]">{entry.ringkasan}</p>
                </li>
              ))}
            </ul>
          )}
        </BentoCard>
      </div>

      {/* Feedback Banner */}
      {feedback ? (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={cn(
            "rounded-[var(--radius-input)] border p-3.5 body-5 flex items-center justify-between gap-3",
            feedback.type === "err"
              ? "border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-ink)]"
              : "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-ink)]"
          )}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="min-h-[36px] px-2.5 caption-4 underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      ) : null}

      {/* Main Navigation Tabs (Animated layoutId highlight) */}
      <div
        role="tablist"
        aria-label="Bagian panel admin"
        className="flex flex-wrap gap-2 border-b border-[var(--color-rule)] pb-3"
      >
        {(
          [
            { id: "verifikasi", label: `Antrean Verifikasi (${pendingCount})` },
            { id: "moderasi", label: `Moderasi Produk (${produkList.length})` },
            { id: "master", label: "Data Master Kategori & Wilayah" },
          ] as const
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative min-h-[44px] px-4 py-2 rounded-xl border body-5 cursor-pointer transition-colors",
                selected
                  ? "text-[var(--color-ink)] font-bold border-transparent"
                  : "bg-[var(--surface-elevated)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]"
              )}
            >
              {selected && (
                <motion.span
                  layoutId={reduced ? undefined : "admin-active-tab"}
                  transition={{ duration: reduced ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-xl bg-attitude-pill"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Verifikasi UMKM & Kreator */}
      {activeTab === "verifikasi" ? (
        <div className="space-y-8">
          {/* Status Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "SEMUA", label: "Semua Status" },
                { key: "MENUNGGU", label: "Menunggu Kurasi" },
                { key: "TERVERIFIKASI", label: "Terverifikasi" },
                { key: "DITOLAK", label: "Ditolak" },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={statusFilter === f.key}
                onClick={() => setStatusFilter(f.key)}
                className={cn(
                  "min-h-[40px] px-3.5 py-1.5 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
                  statusFilter === f.key
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
                    : "bg-[var(--color-paper)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Antrean UMKM */}
          <section aria-labelledby="admin-umkm-heading" className="space-y-4">
            <div className="flex items-center gap-2">
              <Storefront size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="admin-umkm-heading" className="heading-6 text-[var(--color-ink)]">
                Kurasi Etalase UMKM (<span className="num">{filteredUmkm.length}</span>)
              </h2>
            </div>

            {filteredUmkm.length === 0 ? (
              <EmptyState
                title="Tidak ada UMKM pada filter ini"
                description="Semua pengajuan pada status terpilih sudah selesai ditinjau."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredUmkm.map((u) => {
                  const isBusy = busyKey === `UMKM-${u.id}`;
                  return (
                    <article
                      key={u.id}
                      className="surface-elevated p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4 min-w-0">
                          {u.fotoSampul ? (
                            <div className="relative h-16 w-20 shrink-0 rounded-[8px] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                              <Image
                                src={u.fotoSampul}
                                alt={`Sampul ${u.namaUsaha}`}
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            </div>
                          ) : null}
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="title-1 text-[var(--color-ink)]">{u.namaUsaha}</h3>
                              <StatusBadge status={u.statusVerifikasi} />
                            </div>
                            <p className="caption-2">
                              Pemilik: <strong className="text-[var(--color-ink)]">{u.namaPemilik}</strong> ({u.email})
                              {" "}/ {u.kategoriNama} / {u.lokasiNama} / <span className="num">{u.jumlahProduk} produk</span>
                            </p>
                          </div>
                        </div>

                        {u.statusVerifikasi === "TERVERIFIKASI" ? (
                          <Link
                            href={`/etalase/${u.slug}`}
                            className="min-h-[40px] inline-flex items-center gap-1 body-5 text-[var(--color-accent)] no-underline shrink-0"
                          >
                            <span>Lihat Etalase</span>
                            <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
                          </Link>
                        ) : null}
                      </div>

                      <p className="body-6 text-[var(--color-ink-2)]">{u.deskripsi}</p>

                      {u.catatanAdmin ? (
                        <p className="caption-2 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] px-3 py-2">
                          Catatan admin: {u.catatanAdmin}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {u.statusVerifikasi !== "TERVERIFIKASI" ? (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            loading={isBusy}
                            onClick={() => updateVerifikasi("UMKM", u.id, "TERVERIFIKASI")}
                          >
                            Setujui Tampil Publik
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="quiet"
                          size="sm"
                          onClick={() =>
                            setPreviewIds((prev) => ({
                              ...prev,
                              [u.id]: !(prev[u.id] ?? u.statusVerifikasi === "MENUNGGU"),
                            }))
                          }
                        >
                          <Eye size={15} weight="regular" aria-hidden="true" />
                          <span>
                            {(previewIds[u.id] ?? u.statusVerifikasi === "MENUNGGU")
                              ? "Tutup Pratinjau Kartu"
                              : "Pratinjau Kartu Publik"}
                          </span>
                        </Button>
                        {u.statusVerifikasi !== "DITOLAK" ? (
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectReason(u.catatanAdmin ?? "");
                              setRejectError(undefined);
                              setRejectTarget({ target: "UMKM", id: u.id, label: u.namaUsaha });
                            }}
                          >
                            Tolak / Tangguhkan
                          </Button>
                        ) : null}
                        {u.statusVerifikasi !== "MENUNGGU" ? (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              updateVerifikasi("UMKM", u.id, "MENUNGGU", "Dikembalikan ke antrean peninjauan.")
                            }
                          >
                            Tinjau Ulang
                          </Button>
                        ) : null}
                      </div>

                      {/* Live Public Storefront Card Preview before Curation Decision */}
                      {(previewIds[u.id] ?? u.statusVerifikasi === "MENUNGGU") && (
                        <div className="pt-3 border-t border-[var(--color-rule)]">
                          <p className="caption-4 text-[var(--color-accent)] font-semibold mb-2.5">
                            Pratinjau Tampilan di Katalog Publik
                          </p>
                          <div className="max-w-sm rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] overflow-hidden shadow-[var(--shadow-card)]">
                            <div className="relative aspect-[4/3] bg-[var(--color-paper-2)]">
                              <Image
                                src={u.fotoSampul || "/images/hero-umkm-kopi.jpg"}
                                alt={`Pratinjau ${u.namaUsaha}`}
                                fill
                                sizes="384px"
                                className="object-cover"
                              />
                              {u.hargaMulai ? (
                                <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] font-mono text-xs font-semibold text-[var(--color-ink)] num">
                                  Mulai {formatRupiah(u.hargaMulai)}
                                </span>
                              ) : null}
                            </div>
                            <div className="p-4 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="caption-4 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                                  {u.kategoriNama}
                                </span>
                                <span className="inline-flex items-center gap-1 caption-4 text-[var(--color-success)]">
                                  <CheckCircle size={13} weight="fill" aria-hidden="true" />
                                  <span>Terverifikasi</span>
                                </span>
                              </div>
                              <p className="title-2 text-[var(--color-ink)]">{u.namaUsaha}</p>
                              <p className="body-6 text-[var(--color-ink-2)] line-clamp-2">
                                {u.deskripsi}
                              </p>
                              <div className="pt-2 border-t border-[var(--color-rule)] flex items-center justify-between caption-4 text-[var(--color-ink-2)]">
                                <span>{u.lokasiNama}</span>
                                <span>
                                  {u.jamBuka || "08.00 - 20.00 WIB"} ({u.jumlahProduk} menu)
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Antrean Kreator */}
          <section aria-labelledby="admin-kreator-heading" className="space-y-4">
            <div className="flex items-center gap-2">
              <Palette size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="admin-kreator-heading" className="heading-6 text-[var(--color-ink)]">
                Kurasi Kreator Jasa Lokal (<span className="num">{filteredKreator.length}</span>)
              </h2>
            </div>

            {filteredKreator.length === 0 ? (
              <EmptyState
                title="Tidak ada kreator pada filter ini"
                description="Semua pengajuan kreator pada status terpilih sudah selesai ditinjau."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredKreator.map((k) => {
                  const isBusy = busyKey === `KREATOR-${k.id}`;
                  return (
                    <article
                      key={k.id}
                      className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="title-1 text-[var(--color-ink)]">{k.namaStudio}</h3>
                            <StatusBadge status={k.statusVerifikasi} />
                          </div>
                          <p className="caption-2">
                            Kreator: <strong className="text-[var(--color-ink)]">{k.namaPemilik}</strong> ({k.email})
                            | {k.kategoriNama} | {k.lokasiNama} | Mulai{" "}
                            <span className="num font-semibold">{formatRupiah(k.hargaMulai)}</span> |{" "}
                            <span className="num">{k.jumlahPortofolio} portofolio</span>
                          </p>
                        </div>
                      </div>

                      <p className="body-6 text-[var(--color-ink-2)]">{k.bio}</p>

                      {k.catatanAdmin ? (
                        <p className="caption-2 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] px-3 py-2">
                          Catatan admin: {k.catatanAdmin}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-2.5 pt-1">
                        {k.statusVerifikasi !== "TERVERIFIKASI" ? (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            loading={isBusy}
                            onClick={() => updateVerifikasi("KREATOR", k.id, "TERVERIFIKASI")}
                          >
                            Aktifkan di Bursa SAW
                          </Button>
                        ) : null}
                        {k.statusVerifikasi !== "DITOLAK" ? (
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => {
                              setRejectReason(k.catatanAdmin ?? "");
                              setRejectError(undefined);
                              setRejectTarget({ target: "KREATOR", id: k.id, label: k.namaStudio });
                            }}
                          >
                            Tolak / Tangguhkan
                          </Button>
                        ) : null}
                        {k.statusVerifikasi !== "MENUNGGU" ? (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() =>
                              updateVerifikasi("KREATOR", k.id, "MENUNGGU", "Dikembalikan ke antrean peninjauan.")
                            }
                          >
                            Tinjau Ulang
                          </Button>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : null}

      {/* TAB 2: Moderasi Produk */}
      {activeTab === "moderasi" ? (
        <section aria-labelledby="moderasi-heading" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Package size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="moderasi-heading" className="heading-6 text-[var(--color-ink)]">
                Moderasi Katalog Produk Etalase
              </h2>
            </div>

            <div className="w-full sm:w-72">
              <label htmlFor="cari-moderasi" className="visually-hidden">
                Cari nama produk atau nama UMKM
              </label>
              <input
                id="cari-moderasi"
                type="search"
                value={produkQuery}
                onChange={(e) => setProdukQuery(e.target.value)}
                placeholder="Cari produk atau nama usaha..."
                className="input-field"
              />
            </div>
          </div>

          {filteredProduk.length === 0 ? (
            <EmptyState
              title="Tidak ada produk ditemukan"
              description="Ubah kata kunci pencarian atau pastikan UMKM telah menambahkan item produk."
            />
          ) : (
            <div className="space-y-3">
              {filteredProduk.map((item) => {
                const isBusy = busyKey === `PRODUK-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="body-1 text-[var(--color-ink)]">{item.nama}</p>
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-[var(--radius-pill)] caption-4 border",
                            item.tersedia
                              ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                              : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-muted)]"
                          )}
                        >
                          {item.tersedia ? "Tampil di Etalase" : "Disembunyikan"}
                        </span>
                      </div>
                      <p className="caption-2">
                        UMKM: <strong className="text-[var(--color-ink)]">{item.umkmNama}</strong> | Harga
                        referensi <span className="num font-semibold">{formatRupiah(item.harga)}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        loading={isBusy}
                        onClick={() => handleModerasiProduk(item.id, "TOGGLE", !item.tersedia)}
                      >
                        {item.tersedia ? "Sembunyikan" : "Tampilkan Lagi"}
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        disabled={isBusy}
                        onClick={() => handleModerasiProduk(item.id, "HAPUS")}
                      >
                        <Trash size={16} weight="regular" aria-hidden="true" />
                        <span>Hapus</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {/* TAB 3: Data Master Kategori & Wilayah */}
      {activeTab === "master" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Kategori */}
          <section
            aria-labelledby="master-kategori-heading"
            className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-5"
          >
            <div className="flex items-center gap-2">
              <Tag size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="master-kategori-heading" className="heading-6 text-[var(--color-ink)]">
                Master Kategori Usaha & Jasa
              </h2>
            </div>

            <form onSubmit={handleCreateKategori} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <Field id="kat-nama" label="Nama Kategori" required className="sm:col-span-2">
                {(props) => (
                  <input
                    {...props}
                    type="text"
                    value={katNama}
                    onChange={(e) => setKatNama(e.target.value)}
                    placeholder="Contoh: Olahan Laut"
                    className="input-field"
                    required
                  />
                )}
              </Field>
              <Field id="kat-untuk" label="Peruntukan" required>
                {(props) => (
                  <select
                    {...props}
                    value={katUntuk}
                    onChange={(e) => setKatUntuk(e.target.value as "UMKM" | "KREATOR")}
                    className="input-field"
                  >
                    <option value="UMKM">UMKM</option>
                    <option value="KREATOR">Kreator</option>
                  </select>
                )}
              </Field>
              <div className="sm:col-span-3">
                <Button type="submit" variant="primary" size="sm" loading={busyKey === "NEW-KATEGORI"}>
                  <Plus size={16} weight="bold" aria-hidden="true" />
                  <span>Tambah Kategori</span>
                </Button>
              </div>
            </form>

            <ul className="divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
              {kategoriList.map((k) => (
                <li key={k.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="body-5 text-[var(--color-ink)]">
                      {k.nama}{" "}
                      <span className="ml-1.5 px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] caption-4">
                        {k.untuk}
                      </span>
                    </p>
                    <p className="caption-4 num">Digunakan oleh {k.terpakaiCount} profil</p>
                  </div>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={k.terpakaiCount > 0 || busyKey === `DEL-KATEGORI-${k.id}`}
                    onClick={() => handleDeleteMaster("KATEGORI", k.id)}
                  >
                    Hapus
                  </Button>
                </li>
              ))}
            </ul>
          </section>

          {/* Lokasi */}
          <section
            aria-labelledby="master-lokasi-heading"
            className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-5"
          >
            <div className="flex items-center gap-2">
              <MapPin size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)]" />
              <h2 id="master-lokasi-heading" className="heading-6 text-[var(--color-ink)]">
                Master Wilayah Kecamatan
              </h2>
            </div>

            <form onSubmit={handleCreateLokasi} className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <Field id="lok-nama" label="Nama Kecamatan" required>
                {(props) => (
                  <input
                    {...props}
                    type="text"
                    value={lokNama}
                    onChange={(e) => setLokNama(e.target.value)}
                    placeholder="Contoh: Ngaliyan"
                    className="input-field"
                    required
                  />
                )}
              </Field>
              <Field id="lok-kota" label="Kota / Kabupaten" required>
                {(props) => (
                  <input
                    {...props}
                    type="text"
                    value={lokKota}
                    onChange={(e) => setLokKota(e.target.value)}
                    placeholder="Semarang"
                    className="input-field"
                    required
                  />
                )}
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit" variant="primary" size="sm" loading={busyKey === "NEW-LOKASI"}>
                  <Plus size={16} weight="bold" aria-hidden="true" />
                  <span>Tambah Wilayah</span>
                </Button>
              </div>
            </form>

            <ul className="divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
              {lokasiList.map((l) => (
                <li key={l.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="body-5 text-[var(--color-ink)]">
                      {l.nama} <span className="caption-4">({l.kota})</span>
                    </p>
                    <p className="caption-4 num">Digunakan oleh {l.terpakaiCount} profil</p>
                  </div>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={l.terpakaiCount > 0 || busyKey === `DEL-LOKASI-${l.id}`}
                    onClick={() => handleDeleteMaster("LOKASI", l.id)}
                  >
                    Hapus
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}

      {/* Modal Alasan Penolakan / Penangguhan */}
      <DialogModal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Tolak atau Tangguhkan ${rejectTarget?.label ?? ""}`}
        description="Berikan catatan alasan yang jelas agar pemilik usaha atau kreator mengetahui berkas atau profil yang perlu diperbaiki."
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <Field id="alasan-tolak" label="Catatan Perbaikan untuk Pemohon" required error={rejectError}>
            {(props) => (
              <textarea
                {...props}
                rows={3}
                value={rejectReason}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  setRejectError(undefined);
                }}
                placeholder="Contoh: Mohon lengkapi deskripsi produk dan nomor WhatsApp usaha yang dapat dihubungi."
                className="input-field min-h-[96px]"
              />
            )}
          </Field>

          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" size="md" onClick={() => setRejectTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="danger" size="md" loading={busyKey !== null}>
              Simpan Status Ditolak
            </Button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}

