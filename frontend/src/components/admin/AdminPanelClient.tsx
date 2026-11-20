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
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { DialogModal } from "@/components/ui/DialogModal";
import { EmptyState } from "@/components/ui/StateViews";
import { clientApiFetch } from "@/lib/client-api";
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
  kontak: string;
  fotoSampul: string;
  statusVerifikasi: VerificationStatus;
  catatanAdmin: string | null;
  jumlahProduk: number;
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

  const pendingCount =
    umkmList.filter((u) => u.statusVerifikasi === "MENUNGGU").length +
    kreatorList.filter((k) => k.statusVerifikasi === "MENUNGGU").length;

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
      {/* Governance Boundary Banner (PRD Bagian 5) */}
      <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 flex items-start gap-3">
        <ShieldCheck size={20} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="body-4 text-[var(--color-ink)]">Tata Kelola Platform Tanpa Intervensi Bisnis</p>
          <p className="caption-2">
            Admin mengkurasi keaslian mitra, menjaga kelayakan etalase, dan memelihara data wilayah.
            Keputusan pemilihan kreator maupun supplier tetap sepenuhnya berada di tangan UMKM.
          </p>
        </div>
      </div>

      {/* KPI Ribbon */}
      <section aria-label="Ringkasan antrean admin" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-1">
          <p className="caption-1">Menunggu Verifikasi</p>
          <p className="heading-4 num text-[var(--color-ink)]">{pendingCount}</p>
          <p className="caption-4">Pengajuan UMKM & Kreator baru</p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-1">
          <p className="caption-1">Total UMKM Terdaftar</p>
          <p className="heading-4 num text-[var(--color-ink)]">{umkmList.length}</p>
          <p className="caption-4">
            <span className="num">{umkmList.filter((u) => u.statusVerifikasi === "TERVERIFIKASI").length}</span>{" "}
            aktif di etalase
          </p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-1">
          <p className="caption-1">Total Kreator Terdaftar</p>
          <p className="heading-4 num text-[var(--color-ink)]">{kreatorList.length}</p>
          <p className="caption-4">
            <span className="num">{kreatorList.filter((k) => k.statusVerifikasi === "TERVERIFIKASI").length}</span>{" "}
            aktif di bursa SAW
          </p>
        </div>
        <div className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] p-4 space-y-1">
          <p className="caption-1">Produk Dalam Katalog</p>
          <p className="heading-4 num text-[var(--color-ink)]">{produkList.length}</p>
          <p className="caption-4">
            <span className="num">{kategoriList.length}</span> kategori &{" "}
            <span className="num">{lokasiList.length}</span> wilayah
          </p>
        </div>
      </section>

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
                "relative min-h-[44px] px-4 py-2 rounded-[var(--radius-input)] border body-5 cursor-pointer transition-colors",
                selected
                  ? "text-[var(--color-paper)] border-[var(--color-ink)]"
                  : "bg-[var(--surface-elevated)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:bg-[var(--color-paper-2)]"
              )}
            >
              {selected && (
                <motion.span
                  layoutId={reduced ? undefined : "admin-active-tab"}
                  transition={{ duration: reduced ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-[var(--radius-input)] bg-[var(--color-ink)]"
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

