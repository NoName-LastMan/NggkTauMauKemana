"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ChartBar,
  CheckCircle,
  Clock,
  ClockCounterClockwise,
  MapPin,
  Package,
  Palette,
  Plus,
  ShieldCheck,
  Storefront,
  Tag,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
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
  namaUsaha: string;
  namaPemilik: string;
  email: string;
  deskripsi: string;
  kategoriNama: string;
  lokasiNama: string;
  kontak: string;
  fotoSampul: string;
  statusVerifikasi: VerificationStatus;
  catatanAdmin: string | null;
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
  jumlahLayanan: number;
}

export interface AdminLayananItem {
  id: string;
  judul: string;
  deskripsi: string;
  harga: number;
  estimasiHari: number;
  aktif: boolean;
  kreatorId: string;
  kreatorNama: string;
  kreatorStatus: VerificationStatus;
  kategoriNama: string;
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
  layananList: AdminLayananItem[];
  kategoriList: AdminKategoriItem[];
  lokasiList: AdminLokasiItem[];
  permintaanStats: { totalBrief: number; paketLangsung: number; selesai: number };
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
  layananList,
  kategoriList,
  lokasiList,
  permintaanStats,
}: AdminPanelClientProps) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [activeTab, setActiveTab] = React.useState<AdminTab>("verifikasi");
  const [statusFilter, setStatusFilter] = React.useState<VerificationStatus | "SEMUA">("SEMUA");
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [busyKey, setBusyKey] = React.useState<string | null>(null);

  const [rejectTarget, setRejectTarget] = React.useState<{
    target: "UMKM" | "KREATOR";
    id: string;
    label: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = React.useState("");
  const [rejectError, setRejectError] = React.useState<string | undefined>();

  const [layananQuery, setLayananQuery] = React.useState("");
  const [katNama, setKatNama] = React.useState("");
  const [katUntuk, setKatUntuk] = React.useState<"UMKM" | "KREATOR">("UMKM");
  const [lokNama, setLokNama] = React.useState("");
  const [lokKota, setLokKota] = React.useState("Kota Semarang");
  const [auditEntries, setAuditEntries] = React.useState<
    Array<{ id: string; waktu: string; ringkasan: string }>
  >([]);

  const pendingUmkmCount = umkmList.filter((u) => u.statusVerifikasi === "MENUNGGU").length;
  const pendingKreatorCount = kreatorList.filter((k) => k.statusVerifikasi === "MENUNGGU").length;
  const pendingCount = pendingUmkmCount + pendingKreatorCount;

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
        "/api/v1/admin/verifikasi",
        {
          method: "PATCH",
          body: JSON.stringify({ target, id, status, catatanAdmin }),
        },
        "Gagal memperbarui status verifikasi."
      );
      const label =
        target === "UMKM"
          ? umkmList.find((u) => u.id === id)?.namaUsaha || "UMKM"
          : kreatorList.find((k) => k.id === id)?.namaStudio || "Kreator";
      pushAuditEntry(`${target} "${label}" diubah menjadi ${status}`);
      setFeedback({ type: "ok", text: `Status ${target} diperbarui menjadi ${status}.` });
      router.refresh();
      return true;
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal memperbarui kurasi.",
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
      setRejectError("Masukkan catatan alasan penolakan minimal 6 karakter.");
      return;
    }
    setRejectError(undefined);
    const ok = await updateVerifikasi(
      rejectTarget.target,
      rejectTarget.id,
      "DITOLAK",
      rejectReason.trim()
    );
    if (ok) {
      setRejectTarget(null);
      setRejectReason("");
    }
  }

  async function handleModerasiLayanan(item: AdminLayananItem) {
    setFeedback(null);
    setBusyKey(`LAYANAN-${item.id}`);
    const nextStatus = item.aktif ? "NONAKTIF" : "AKTIF";
    try {
      await clientApiFetch(
        "/api/v1/admin/verifikasi",
        {
          method: "PATCH",
          body: JSON.stringify({ target: "LAYANAN", id: item.id, status: nextStatus }),
        },
        "Gagal memoderasi paket jasa."
      );
      pushAuditEntry(`Paket "${item.judul}" diubah menjadi ${nextStatus}`);
      setFeedback({
        type: "ok",
        text: `Status tayang paket "${item.judul}" diperbarui menjadi ${nextStatus}.`,
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal memoderasi paket jasa.",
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
        "/api/v1/admin/master",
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
        "/api/v1/admin/master",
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
        `/api/v1/admin/master?type=${type}&id=${encodeURIComponent(id)}`,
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
  const filteredLayanan = layananList.filter((l) => {
    const q = layananQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      l.judul.toLowerCase().includes(q) ||
      l.kreatorNama.toLowerCase().includes(q) ||
      l.kategoriNama.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Governance Boundary Banner */}
      <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} weight="regular" className="text-[var(--color-accent)] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="body-4 text-[var(--color-ink)]">Tata Kelola Platform Tanpa Intervensi Bisnis</p>
            <p className="caption-2">
              {pendingUmkmCount} UMKM &amp; {pendingKreatorCount} kreator menunggu kurasi •{" "}
              {permintaanStats.totalBrief} brief terbuka &amp; {permintaanStats.paketLangsung} paket
              langsung ({permintaanStats.selesai} selesai).
            </p>
          </div>
        </div>
        <Link href="/dampak" className="btn btn--secondary btn--sm shrink-0 no-underline">
          <ChartBar size={15} weight="regular" aria-hidden="true" />
          <span>Laporan Dampak SDG 8</span>
          <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <section aria-label="Ringkasan antrean admin" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SparklineKpiCard
          label="Menunggu Verifikasi"
          value={pendingCount}
          trendLabel={`${pendingUmkmCount} UMKM & ${pendingKreatorCount} Kreator`}
          icon={<Clock size={18} weight="duotone" />}
          series={[4, 3, 5, 3, 2, Math.max(1, pendingCount)]}
          accent="rose"
        />
        <SparklineKpiCard
          label="UMKM Terdaftar"
          value={umkmList.length}
          trendLabel={`${umkmList.filter((u) => u.statusVerifikasi === "TERVERIFIKASI").length} terverifikasi`}
          icon={<Storefront size={18} weight="duotone" />}
          series={[2, 3, 4, 4, Math.max(1, umkmList.length)]}
          accent="cobalt"
        />
        <SparklineKpiCard
          label="Kreator Terdaftar"
          value={kreatorList.length}
          trendLabel={`${kreatorList.filter((k) => k.statusVerifikasi === "TERVERIFIKASI").length} aktif di /jasa`}
          icon={<Palette size={18} weight="duotone" />}
          series={[3, 4, 5, 6, Math.max(1, kreatorList.length)]}
          accent="iris"
        />
        <SparklineKpiCard
          label="Paket Jasa (Gigs)"
          value={layananList.length}
          trendLabel={`${layananList.filter((l) => l.aktif).length} aktif tayang`}
          icon={<Package size={18} weight="duotone" />}
          series={[4, 5, 6, 7, Math.max(1, layananList.length)]}
          accent="emerald"
        />
      </section>

      {/* Ecosystem Chart + Session Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          {districtGaps.length >= 2 && (
            <SmoothSplineAreaChart
              title="Sebaran Ekosistem UMKM vs Kreator per Kecamatan"
              subtitle="Perbandingan jumlah UMKM aktif dan kreator pendukung per wilayah."
              primaryLabel="UMKM Aktif"
              secondaryLabel="Kreator Siap"
              data={districtGaps.slice(0, 8).map((d) => ({
                label: d.nama.replace("Kec. ", ""),
                primary: d.umkmVerified,
                secondary: d.kreatorVerified,
                extra: d.ratioGap ? "Minim Kreator" : "Seimbang",
              }))}
            />
          )}

          <BentoCard as="section" className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
              <div className="flex items-center gap-2">
                <MapPin size={18} weight="duotone" className="text-[var(--color-accent)]" />
                <h2 className="title-2 text-[var(--color-ink)]">Kesenjangan Ekosistem per Kecamatan</h2>
              </div>
              <span className="caption-4">UMKM aktif vs kreator lokal</span>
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
                    <span>{d.umkmVerified} UMKM</span>
                    <span>{d.kreatorVerified} Kreator</span>
                  </div>
                  <a
                    href={buildGoogleMapsExternalUrl(resolveDistrictGeo(d.nama, d.kota).query)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 caption-4 text-[var(--color-accent)] hover:underline"
                  >
                    <span>Cek wilayah di Maps</span>
                    <ArrowUpRight size={12} weight="regular" />
                  </a>
                </div>
              ))}
            </div>
          </BentoCard>
        </div>

        <BentoCard as="section" className="lg:col-span-4 p-5 space-y-3 h-fit">
          <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
            <ClockCounterClockwise size={18} weight="duotone" className="text-[var(--color-accent)]" />
            <h2 className="title-2 text-[var(--color-ink)]">Log Aktivitas Kurasi</h2>
          </div>
          {auditEntries.length === 0 ? (
            <p className="caption-2 text-[var(--color-muted)] py-3">
              Keputusan verifikasi dan moderasi pada sesi ini akan tercatat otomatis di sini.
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

      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={cn(
            "rounded-[var(--radius-input)] border p-3.5 body-5 flex items-center justify-between gap-3",
            feedback.type === "err"
              ? "border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)]"
              : "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-ink)]"
          )}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} className="caption-4 underline cursor-pointer">
            Tutup
          </button>
        </div>
      )}

      {/* Tabs */}
      <div role="tablist" aria-label="Bagian panel admin" className="flex flex-wrap gap-2 border-b border-[var(--color-rule)] pb-3">
        {(
          [
            { id: "verifikasi", label: `Antrean Verifikasi (${pendingCount})` },
            { id: "moderasi", label: `Moderasi Paket Jasa (${layananList.length})` },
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
                  : "bg-[var(--surface-elevated)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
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
      {activeTab === "verifikasi" && (
        <div className="space-y-8">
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
                onClick={() => setStatusFilter(f.key)}
                className={cn(
                  "min-h-[38px] px-3.5 rounded-full border body-5 cursor-pointer transition-colors",
                  statusFilter === f.key
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
                    : "bg-[var(--color-paper)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Kurasi UMKM */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Storefront size={20} weight="regular" className="text-[var(--color-accent)]" />
              <h2 className="heading-6 text-[var(--color-ink)]">
                Kurasi Akun UMKM ({filteredUmkm.length})
              </h2>
            </div>

            {filteredUmkm.length === 0 ? (
              <EmptyState title="Tidak ada UMKM pada filter ini" description="Semua pengajuan sudah ditinjau." />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredUmkm.map((u) => {
                  const isBusy = busyKey === `UMKM-${u.id}`;
                  return (
                    <article key={u.id} className="surface-elevated p-5 space-y-3">
                      <div className="flex items-start gap-4">
                        {u.fotoSampul && (
                          <div className="relative h-14 w-18 shrink-0 rounded-[8px] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
                            <Image src={u.fotoSampul} alt={u.namaUsaha} fill sizes="72px" className="object-cover" />
                          </div>
                        )}
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="title-1 text-[var(--color-ink)]">{u.namaUsaha}</h3>
                            <StatusBadge status={u.statusVerifikasi} />
                          </div>
                          <p className="caption-2">
                            Pemilik: <strong>{u.namaPemilik}</strong> ({u.email}) • {u.kategoriNama} • {u.lokasiNama}
                          </p>
                        </div>
                      </div>

                      <p className="body-6 text-[var(--color-ink-2)]">{u.deskripsi}</p>

                      {u.catatanAdmin && (
                        <p className="caption-2 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)] px-3 py-2">
                          Catatan admin: {u.catatanAdmin}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {u.statusVerifikasi !== "TERVERIFIKASI" && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            loading={isBusy}
                            onClick={() => updateVerifikasi("UMKM", u.id, "TERVERIFIKASI")}
                          >
                            Setujui Akun UMKM
                          </Button>
                        )}
                        {u.statusVerifikasi !== "DITOLAK" && (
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
                            Tolak
                          </Button>
                        )}
                        {u.statusVerifikasi !== "MENUNGGU" && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => updateVerifikasi("UMKM", u.id, "MENUNGGU")}
                          >
                            Tinjau Ulang
                          </Button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Kurasi Kreator */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Palette size={20} weight="regular" className="text-[var(--color-accent)]" />
              <h2 className="heading-6 text-[var(--color-ink)]">
                Kurasi Studio Kreator ({filteredKreator.length})
              </h2>
            </div>

            {filteredKreator.length === 0 ? (
              <EmptyState title="Tidak ada Kreator pada filter ini" description="Semua pengajuan sudah ditinjau." />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredKreator.map((k) => {
                  const isBusy = busyKey === `KREATOR-${k.id}`;
                  return (
                    <article key={k.id} className="surface-elevated p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="title-1 text-[var(--color-ink)]">{k.namaStudio}</h3>
                            <StatusBadge status={k.statusVerifikasi} />
                          </div>
                          <p className="caption-2">
                            {k.namaPemilik} ({k.email}) • {k.kategoriNama} • {k.lokasiNama} • Mulai{" "}
                            {formatRupiah(k.hargaMulai)} • {k.jumlahLayanan} paket •{" "}
                            {k.jumlahPortofolio} portofolio
                          </p>
                        </div>

                        {k.statusVerifikasi === "TERVERIFIKASI" && (
                          <Link
                            href={`/jasa/${k.id}`}
                            className="inline-flex items-center gap-1 body-5 text-[var(--color-accent)] no-underline shrink-0"
                          >
                            <span>Lihat Profil Publik</span>
                            <ArrowUpRight size={15} weight="regular" />
                          </Link>
                        )}
                      </div>

                      <p className="body-6 text-[var(--color-ink-2)]">{k.bio}</p>

                      {k.catatanAdmin && (
                        <p className="caption-2 rounded-lg bg-[var(--color-paper-2)] border border-[var(--color-rule)] px-3 py-2">
                          Catatan admin: {k.catatanAdmin}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {k.statusVerifikasi !== "TERVERIFIKASI" && (
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            loading={isBusy}
                            onClick={() => updateVerifikasi("KREATOR", k.id, "TERVERIFIKASI")}
                          >
                            Setujui Tampil di /jasa
                          </Button>
                        )}
                        {k.statusVerifikasi !== "DITOLAK" && (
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
                            Tolak
                          </Button>
                        )}
                        {k.statusVerifikasi !== "MENUNGGU" && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => updateVerifikasi("KREATOR", k.id, "MENUNGGU")}
                          >
                            Tinjau Ulang
                          </Button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Moderasi Paket Jasa */}
      {activeTab === "moderasi" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="search"
              value={layananQuery}
              onChange={(e) => setLayananQuery(e.target.value)}
              placeholder="Cari judul paket jasa, nama studio, atau kategori..."
              className="input-field sm:max-w-md w-full"
            />
            <p className="caption-4 text-[var(--color-muted)] num">
              Menampilkan {filteredLayanan.length} dari {layananList.length} paket jasa
            </p>
          </div>

          {filteredLayanan.length === 0 ? (
            <EmptyState title="Belum ada paket jasa" description="Tidak ada paket jasa yang cocok dengan pencarian." />
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredLayanan.map((item) => {
                const isBusy = busyKey === `LAYANAN-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className="surface-elevated p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="title-3 text-[var(--color-ink)]">{item.judul}</h3>
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[11px] font-bold",
                            item.aktif
                              ? "bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                              : "bg-[var(--color-error-subtle)] text-[var(--color-error)]"
                          )}
                        >
                          {item.aktif ? "Tayang" : "Dinonaktifkan"}
                        </span>
                      </div>
                      <p className="caption-2">
                        Studio: <strong>{item.kreatorNama}</strong> ({item.kategoriNama}) •{" "}
                        {formatRupiah(item.harga)} • {item.estimasiHari} hari
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.kreatorStatus === "TERVERIFIKASI" && (
                        <Link
                          href={`/jasa/${item.kreatorId}?paket=${encodeURIComponent(item.id)}`}
                          className="btn btn--secondary btn--sm no-underline"
                        >
                          Lihat
                        </Link>
                      )}
                      <Button
                        type="button"
                        variant={item.aktif ? "danger" : "primary"}
                        size="sm"
                        loading={isBusy}
                        onClick={() => handleModerasiLayanan(item)}
                      >
                        {item.aktif ? "Nonaktifkan Tayang" : "Aktifkan Kembali"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Master Data */}
      {activeTab === "master" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BentoCard className="p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
              <Tag size={18} weight="duotone" className="text-[var(--color-accent)]" />
              <h2 className="title-2 text-[var(--color-ink)]">Master Kategori ({kategoriList.length})</h2>
            </div>

            <form onSubmit={handleCreateKategori} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={katNama}
                onChange={(e) => setKatNama(e.target.value)}
                placeholder="Nama kategori baru"
                className="input-field flex-1 min-w-[160px]"
              />
              <select
                value={katUntuk}
                onChange={(e) => setKatUntuk(e.target.value as "UMKM" | "KREATOR")}
                className="input-field w-auto"
              >
                <option value="UMKM">UMKM</option>
                <option value="KREATOR">KREATOR</option>
              </select>
              <Button type="submit" variant="primary" size="sm" loading={busyKey === "NEW-KATEGORI"}>
                <Plus size={14} weight="bold" />
                <span>Tambah</span>
              </Button>
            </form>

            <ul className="divide-y divide-[var(--color-rule)]">
              {kategoriList.map((k) => (
                <li key={k.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">{k.nama}</p>
                    <p className="caption-4 text-[var(--color-muted)]">
                      {k.untuk} • dipakai {k.terpakaiCount} mitra
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={k.terpakaiCount > 0 || busyKey === `DEL-KATEGORI-${k.id}`}
                    onClick={() => handleDeleteMaster("KATEGORI", k.id)}
                    className="btn btn--secondary btn--sm cursor-pointer disabled:opacity-40"
                    title={k.terpakaiCount > 0 ? "Masih dipakai mitra" : "Hapus kategori"}
                  >
                    <Trash size={14} weight="regular" />
                  </button>
                </li>
              ))}
            </ul>
          </BentoCard>

          <BentoCard className="p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
              <MapPin size={18} weight="duotone" className="text-[var(--color-accent)]" />
              <h2 className="title-2 text-[var(--color-ink)]">Master Wilayah ({lokasiList.length})</h2>
            </div>

            <form onSubmit={handleCreateLokasi} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={lokNama}
                onChange={(e) => setLokNama(e.target.value)}
                placeholder="Kec. Ngaliyan"
                className="input-field flex-1 min-w-[140px]"
              />
              <input
                type="text"
                value={lokKota}
                onChange={(e) => setLokKota(e.target.value)}
                placeholder="Kota Semarang"
                className="input-field w-40"
              />
              <Button type="submit" variant="primary" size="sm" loading={busyKey === "NEW-LOKASI"}>
                <Plus size={14} weight="bold" />
                <span>Tambah</span>
              </Button>
            </form>

            <ul className="divide-y divide-[var(--color-rule)]">
              {lokasiList.map((l) => (
                <li key={l.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">{l.nama}</p>
                    <p className="caption-4 text-[var(--color-muted)]">
                      {l.kota} • dipakai {l.terpakaiCount} mitra
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={l.terpakaiCount > 0 || busyKey === `DEL-LOKASI-${l.id}`}
                    onClick={() => handleDeleteMaster("LOKASI", l.id)}
                    className="btn btn--secondary btn--sm cursor-pointer disabled:opacity-40"
                    title={l.terpakaiCount > 0 ? "Masih dipakai mitra" : "Hapus wilayah"}
                  >
                    <Trash size={14} weight="regular" />
                  </button>
                </li>
              ))}
            </ul>
          </BentoCard>
        </div>
      )}

      {/* Modal Penolakan */}
      <DialogModal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Tolak Pengajuan ${rejectTarget?.label || ""}`}
        description="Berikan alasan singkat agar pemohon dapat memperbaiki profil dan mengajukan ulang."
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-reject-reason" className="body-5 font-semibold text-[var(--color-ink)] block">
              Catatan Perbaikan
            </label>
            <textarea
              id="admin-reject-reason"
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Contoh: Lengkapi nomor WhatsApp aktif dan deskripsi singkat layanan."
              className="input-field w-full"
            />
            {rejectError && <p className="text-xs font-semibold text-[var(--color-error)]">{rejectError}</p>}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setRejectTarget(null)}>
              Batal
            </Button>
            <Button type="submit" variant="danger" size="sm">
              Kirim Penolakan
            </Button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}
