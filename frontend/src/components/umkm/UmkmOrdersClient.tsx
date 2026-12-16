"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle,
  FileText,
  Printer,
  Star,
  WhatsappLogo,
  XCircle,
} from "@phosphor-icons/react";
import type { ApiPermintaanJasa } from "@/lib/api-client";
import {
  buildAgreementWhatsAppHref,
  buildOrderWhatsAppMessage,
  resolveAgreedTerms,
} from "@/lib/saw/agreement";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { DialogModal } from "@/components/ui/DialogModal";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { AgreementPrintModal } from "@/components/orders/AgreementPrintModal";

interface UmkmOrdersClientProps {
  orders: ApiPermintaanJasa[];
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  MENINJAU: {
    label: "Menunggu Pelamar",
    cls: "bg-[var(--color-amber-subtle)] text-[var(--color-amber)] border border-[var(--color-amber)]/30",
  },
  DIPILIH: {
    label: "Menunggu Konfirmasi Kreator",
    cls: "bg-[var(--color-accent-subtle)] text-[var(--color-accent)] border border-[var(--color-accent)]/30",
  },
  DIKERJAKAN: {
    label: "Sedang Dikerjakan",
    cls: "bg-[var(--color-accent-subtle)] text-[var(--color-accent)] border border-[var(--color-accent)]/40",
  },
  SELESAI: {
    label: "Selesai",
    cls: "bg-[var(--color-success-subtle)] text-[var(--color-success)] border border-[var(--color-success)]/30",
  },
  BATAL: {
    label: "Dibatalkan",
    cls: "bg-[var(--color-error-subtle)] text-[var(--color-error)] border border-[var(--color-error)]/30",
  },
};

export function UmkmOrdersClient({ orders }: UmkmOrdersClientProps) {
  const router = useRouter();
  const [filter, setFilter] = React.useState<"SEMUA" | "AKTIF" | "SELESAI" | "BATAL">("SEMUA");
  const [mouOrder, setMouOrder] = React.useState<ApiPermintaanJasa | null>(null);
  const [reviewOrder, setReviewOrder] = React.useState<ApiPermintaanJasa | null>(null);
  const [rating, setRating] = React.useState(5);
  const [catatan, setCatatan] = React.useState("");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filtered = React.useMemo(() => {
    return orders.filter((o) => {
      if (filter === "AKTIF") return ["MENINJAU", "DIPILIH", "DIKERJAKAN"].includes(o.status);
      if (filter === "SELESAI") return o.status === "SELESAI";
      if (filter === "BATAL") return o.status === "BATAL";
      return true;
    });
  }, [orders, filter]);

  async function handleCompleteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reviewOrder) return;
    setBusyId(reviewOrder.id);
    setFeedback(null);
    try {
      await clientApiFetch(
        "/api/v1/umkm/permintaan-jasa",
        {
          method: "PATCH",
          body: JSON.stringify({
            permintaanId: reviewOrder.id,
            selesai: true,
            rating,
            catatan: catatan.trim() || "Kolaborasi selesai dengan baik.",
          }),
        },
        "Gagal mencatat penyelesaian pesanan."
      );
      setReviewOrder(null);
      setRating(5);
      setCatatan("");
      setFeedback({ type: "ok", text: "Pesanan ditandai selesai dan rating kreator diperbarui." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan ulasan.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancelBrief(briefId: string) {
    setBusyId(briefId);
    setFeedback(null);
    try {
      await clientApiFetch(
        `/api/v1/umkm/permintaan-jasa/${encodeURIComponent(briefId)}/batal`,
        { method: "PATCH" },
        "Gagal membatalkan brief."
      );
      setFeedback({ type: "ok", text: "Brief terbuka berhasil dibatalkan." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal membatalkan brief.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "SEMUA", label: `Semua (${orders.length})` },
              {
                key: "AKTIF",
                label: `Berjalan (${orders.filter((o) => ["MENINJAU", "DIPILIH", "DIKERJAKAN"].includes(o.status)).length})`,
              },
              {
                key: "SELESAI",
                label: `Selesai (${orders.filter((o) => o.status === "SELESAI").length})`,
              },
              {
                key: "BATAL",
                label: `Dibatalkan (${orders.filter((o) => o.status === "BATAL").length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={cn(
                "min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors",
                filter === tab.key
                  ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
                  : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:border-[var(--color-rule-2)]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/umkm/brief/baru" className="btn btn--secondary btn--sm no-underline">
            <FileText size={15} weight="bold" aria-hidden="true" />
            <span>Buat Brief Baru</span>
          </Link>
          <Link href="/jasa" className="btn btn--primary btn--sm no-underline">
            <Briefcase size={15} weight="bold" aria-hidden="true" />
            <span>Cari Paket Jasa</span>
          </Link>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={cn(
            "rounded-xl border p-3.5 text-sm font-medium flex items-center justify-between gap-3",
            feedback.type === "err"
              ? "border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)]"
              : "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
          )}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <BentoCard className="p-8 text-center space-y-3">
          <p className="title-3 text-[var(--color-ink)]">Belum ada pesanan pada filter ini</p>
          <p className="body-6 text-[var(--color-muted)] max-w-md mx-auto">
            Mulai dengan memesan paket jasa langsung dari katalog kreator lokal atau tulis brief
            kebutuhan sesuai anggaran usahamu.
          </p>
          <div className="flex justify-center gap-2.5 pt-2">
            <Link href="/jasa" className="btn btn--primary btn--sm no-underline">
              Lihat Katalog Jasa
            </Link>
            <Link href="/umkm/brief/baru" className="btn btn--secondary btn--sm no-underline">
              Tulis Brief Baru
            </Link>
          </div>
        </BentoCard>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const badge = STATUS_BADGE[order.status] ?? {
              label: order.status,
              cls: "bg-[var(--color-paper-2)] text-[var(--color-ink-2)]",
            };
            const terms = resolveAgreedTerms(order);
            const hasCreator = Boolean(order.kreatorTerpilih);
            const canReview =
              hasCreator &&
              (order.status === "DIPILIH" || order.status === "DIKERJAKAN") &&
              !(order.historiKerja && order.historiKerja.length > 0);
            const canCancel = order.status === "MENINJAU" && !order.kreatorTerpilihId;
            const waHref = order.kreatorTerpilih?.kontak
              ? buildAgreementWhatsAppHref(
                  order.kreatorTerpilih.kontak,
                  buildOrderWhatsAppMessage(order, "UMKM")
                )
              : null;

            return (
              <BentoCard key={order.id} as="article" className="p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[11px] font-bold text-[var(--color-ink-2)]">
                        {order.tipe === "PAKET_LANGSUNG" ? "Paket Langsung" : "Brief Terbuka"}
                      </span>
                      <span className={cn("px-2.5 py-0.5 rounded-full text-[11px] font-bold", badge.cls)}>
                        {badge.label}
                      </span>
                    </div>
                    <h3 className="title-2 text-[var(--color-ink)]">{terms.judulKerja}</h3>
                    <p className="body-6 text-[var(--color-ink-2)] line-clamp-2">{order.deskripsi}</p>
                  </div>

                  <div className="sm:text-right shrink-0 space-y-0.5">
                    <p className="title-3 font-extrabold text-[var(--color-accent)] num">
                      {formatRupiah(terms.hargaDisepakati)}
                    </p>
                    <p className="caption-4 text-[var(--color-muted)] num">
                      Estimasi {terms.estimasiHari} hari kerja
                    </p>
                  </div>
                </div>

                <OrderTimeline status={order.status} tipe={order.tipe} />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[var(--color-rule)]">
                  <div className="text-xs text-[var(--color-ink-2)]">
                    {order.kreatorTerpilih ? (
                      <span>
                        Kreator:{" "}
                        <strong className="text-[var(--color-ink)]">
                          {order.kreatorTerpilih.namaStudio}
                        </strong>
                        {order.kreatorTerpilih.lokasi?.nama
                          ? ` • ${order.kreatorTerpilih.lokasi.nama}`
                          : ""}
                      </span>
                    ) : (
                      <span>
                        {order.jumlahPenawaran ?? order.penawaran?.length ?? 0} penawaran kreator
                        masuk
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.tipe === "BRIEF" && (
                      <Link
                        href={`/umkm/brief/${order.id}`}
                        className="btn btn--secondary btn--sm no-underline"
                      >
                        <span>
                          {order.status === "MENINJAU" ? "Lihat Pelamar & SAW" : "Detail Brief"}
                        </span>
                        <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                      </Link>
                    )}

                    {hasCreator && (
                      <button
                        type="button"
                        onClick={() => setMouOrder(order)}
                        className="btn btn--secondary btn--sm cursor-pointer"
                      >
                        <Printer size={15} weight="regular" aria-hidden="true" />
                        <span>MoU 1-Halaman</span>
                      </button>
                    )}

                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--secondary btn--sm no-underline"
                      >
                        <WhatsappLogo size={15} weight="fill" className="text-emerald-600" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    {canReview && (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewOrder(order);
                          setRating(5);
                          setCatatan("");
                        }}
                        className="btn btn--primary btn--sm cursor-pointer"
                      >
                        <CheckCircle size={15} weight="fill" aria-hidden="true" />
                        <span>Tandai Selesai &amp; Ulas</span>
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleCancelBrief(order.id)}
                        className="btn btn--danger btn--sm cursor-pointer"
                      >
                        <XCircle size={15} weight="regular" aria-hidden="true" />
                        <span>{busyId === order.id ? "Membatalkan..." : "Batalkan"}</span>
                      </button>
                    )}
                  </div>
                </div>
              </BentoCard>
            );
          })}
        </div>
      )}

      {/* MoU 1-Halaman Modal */}
      <AgreementPrintModal
        open={Boolean(mouOrder)}
        onClose={() => setMouOrder(null)}
        order={mouOrder}
        viewerRole="UMKM"
      />

      {/* Modal Tandai Selesai & Beri Ulasan */}
      <DialogModal
        open={Boolean(reviewOrder)}
        onClose={() => setReviewOrder(null)}
        title="Tandai Pesanan Selesai & Beri Ulasan"
        description={
          reviewOrder
            ? `Ulasan Anda akan otomatis memperbarui rating historis ${reviewOrder.kreatorTerpilih?.namaStudio || "kreator"}.`
            : undefined
        }
      >
        <form onSubmit={handleCompleteSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="body-5 font-semibold text-[var(--color-ink)] block">
              Penilaian Hasil Kerja (1–5 Bintang)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={cn(
                    "inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-sm font-bold cursor-pointer transition-colors",
                    rating === star
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
                      : "bg-[var(--color-paper-2)] text-[var(--color-ink)] border-[var(--color-rule)]"
                  )}
                >
                  <Star size={15} weight="fill" className={rating === star ? "text-amber-300" : "text-amber-500"} />
                  <span>{star}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review-catatan" className="body-5 font-semibold text-[var(--color-ink)] block">
              Ulasan Singkat untuk Kreator
            </label>
            <textarea
              id="review-catatan"
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Foto menu sangat tajam, pengerjaan cepat 2 hari, komunikasi mudah!"
              className="input-field w-full"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setReviewOrder(null)}
              className="btn btn--secondary btn--sm cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={Boolean(busyId)}
              className="btn btn--primary btn--sm cursor-pointer"
            >
              {busyId ? "Menyimpan..." : "Simpan & Selesaikan"}
            </button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}
