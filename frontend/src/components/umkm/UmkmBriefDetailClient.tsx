"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Printer,
  Star,
  WhatsappLogo,
  XCircle,
} from "@phosphor-icons/react";
import type { ApiPenawaranJasa, ApiPermintaanJasa } from "@/lib/api-client";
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
import { BriefSawExplorer } from "@/components/umkm/BriefSawExplorer";

interface UmkmBriefDetailClientProps {
  brief: ApiPermintaanJasa;
  proposals: ApiPenawaranJasa[];
}

export function UmkmBriefDetailClient({ brief, proposals }: UmkmBriefDetailClientProps) {
  const router = useRouter();
  const [busyOfferId, setBusyOfferId] = React.useState<string | null>(null);
  const [busyAction, setBusyAction] = React.useState(false);
  const [mouOpen, setMouOpen] = React.useState(false);
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const [rating, setRating] = React.useState(5);
  const [catatan, setCatatan] = React.useState("");
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  const terms = resolveAgreedTerms(brief);
  const canAccept = brief.status === "MENINJAU" && !brief.kreatorTerpilihId;
  const canCancel = brief.status === "MENINJAU" && !brief.kreatorTerpilihId;
  const canReview =
    Boolean(brief.kreatorTerpilih) &&
    (brief.status === "DIPILIH" || brief.status === "DIKERJAKAN") &&
    !(brief.historiKerja && brief.historiKerja.length > 0);

  const waHref = brief.kreatorTerpilih?.kontak
    ? buildAgreementWhatsAppHref(
        brief.kreatorTerpilih.kontak,
        buildOrderWhatsAppMessage(brief, "UMKM")
      )
    : null;

  async function handleAcceptOffer(penawaranId: string) {
    setBusyOfferId(penawaranId);
    setFeedback(null);
    try {
      await clientApiFetch(
        `/api/v1/umkm/permintaan-jasa/${encodeURIComponent(brief.id)}/terima-penawaran`,
        {
          method: "POST",
          body: JSON.stringify({ penawaranId }),
        },
        "Gagal menerima penawaran kreator."
      );
      setFeedback({
        type: "ok",
        text: "Penawaran kreator diterima! Silakan kirim draf WhatsApp atau cetak MoU 1-halaman.",
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menerima penawaran.",
      });
    } finally {
      setBusyOfferId(null);
    }
  }

  async function handleCancelBrief() {
    setBusyAction(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        `/api/v1/umkm/permintaan-jasa/${encodeURIComponent(brief.id)}/batal`,
        { method: "PATCH" },
        "Gagal membatalkan brief."
      );
      setFeedback({ type: "ok", text: "Brief berhasil dibatalkan." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal membatalkan brief.",
      });
    } finally {
      setBusyAction(false);
    }
  }

  async function handleCompleteSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusyAction(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        "/api/v1/umkm/permintaan-jasa",
        {
          method: "PATCH",
          body: JSON.stringify({
            permintaanId: brief.id,
            selesai: true,
            rating,
            catatan: catatan.trim() || "Pekerjaan selesai dengan baik.",
          }),
        },
        "Gagal mencatat penyelesaian pekerjaan."
      );
      setReviewOpen(false);
      setFeedback({ type: "ok", text: "Kolaborasi selesai dan rating kreator telah diperbarui." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan ulasan.",
      });
    } finally {
      setBusyAction(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/umkm/brief"
          className="inline-flex items-center gap-1.5 body-5 text-[var(--color-ink-2)] hover:text-[var(--color-accent)] no-underline"
        >
          <ArrowLeft size={15} weight="bold" aria-hidden="true" />
          <span>Kembali ke Brief Saya</span>
        </Link>

        {canCancel && (
          <button
            type="button"
            disabled={busyAction}
            onClick={handleCancelBrief}
            className="btn btn--danger btn--sm cursor-pointer"
          >
            <XCircle size={15} weight="regular" aria-hidden="true" />
            <span>{busyAction ? "Membatalkan..." : "Batalkan Brief"}</span>
          </button>
        )}
      </div>

      {/* Ringkasan Brief */}
      <BentoCard className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-xs font-bold">
                {brief.kategoriJasa}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-xs font-semibold text-[var(--color-ink-2)]">
                {brief.status}
              </span>
            </div>
            <h1 className="heading-3 text-[var(--color-ink)]">{terms.judulKerja}</h1>
            <p className="body-5 text-[var(--color-ink-2)]">{brief.deskripsi}</p>
          </div>

          <div className="sm:text-right shrink-0 space-y-0.5">
            <p className="caption-4 text-[var(--color-muted)]">
              {terms.sumberKesepakatan === "PROPOSAL" ? "Harga Disepakati" : "Anggaran Maksimal"}
            </p>
            <p className="heading-4 font-extrabold text-[var(--color-accent)] num">
              {formatRupiah(terms.hargaDisepakati)}
            </p>
            <p className="caption-4 text-[var(--color-muted)] num">
              Target {terms.estimasiHari} hari kerja
            </p>
          </div>
        </div>

        <OrderTimeline status={brief.status} tipe={brief.tipe} />
      </BentoCard>

      {feedback && (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={cn(
            "rounded-xl border p-3.5 text-sm font-medium",
            feedback.type === "err"
              ? "border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)]"
              : "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* Kartu Kreator Terpilih */}
      {brief.kreatorTerpilih && (
        <BentoCard className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[var(--color-accent)]/40">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[var(--color-accent)]">Kreator Terpilih</p>
            <h2 className="title-2 text-[var(--color-ink)]">{brief.kreatorTerpilih.namaStudio}</h2>
            <p className="caption-4 text-[var(--color-ink-2)]">
              Rating {brief.kreatorTerpilih.ratingHistori.toFixed(1)}/5
              {brief.kreatorTerpilih.lokasi?.nama ? ` • ${brief.kreatorTerpilih.lokasi.nama}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMouOpen(true)}
              className="btn btn--secondary btn--sm cursor-pointer"
            >
              <Printer size={15} weight="regular" aria-hidden="true" />
              <span>Cetak MoU 1-Halaman</span>
            </button>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--secondary btn--sm no-underline"
              >
                <WhatsappLogo size={15} weight="fill" className="text-emerald-600" aria-hidden="true" />
                <span>Koordinasi WA</span>
              </a>
            )}
            {canReview && (
              <button
                type="button"
                onClick={() => setReviewOpen(true)}
                className="btn btn--primary btn--sm cursor-pointer"
              >
                <CheckCircle size={15} weight="fill" aria-hidden="true" />
                <span>Tandai Selesai &amp; Beri Ulasan</span>
              </button>
            )}
          </div>
        </BentoCard>
      )}

      {/* Penawaran Masuk & Explainable SAW 2-Mode */}
      <BriefSawExplorer
        proposals={proposals}
        anggaranMaks={brief.anggaranMaks}
        tenggatHari={brief.tenggatHari}
        canAccept={canAccept}
        busyOfferId={busyOfferId}
        onAcceptOffer={handleAcceptOffer}
      />

      <AgreementPrintModal
        open={mouOpen}
        onClose={() => setMouOpen(false)}
        order={brief}
        viewerRole="UMKM"
      />

      <DialogModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Tandai Kolaborasi Selesai & Beri Ulasan"
      >
        <form onSubmit={handleCompleteSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="body-5 font-semibold text-[var(--color-ink)] block">
              Penilaian (1–5 Bintang)
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className={cn(
                    "inline-flex items-center gap-1 px-3 py-2 rounded-xl border text-sm font-bold cursor-pointer",
                    rating === s
                      ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
                      : "bg-[var(--color-paper-2)] text-[var(--color-ink)] border-[var(--color-rule)]"
                  )}
                >
                  <Star size={14} weight="fill" className={rating === s ? "text-amber-300" : "text-amber-500"} />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brief-review-note" className="body-5 font-semibold text-[var(--color-ink)] block">
              Catatan Ulasan
            </label>
            <textarea
              id="brief-review-note"
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Ceritakan pengalaman bekerja sama dengan kreator ini."
              className="input-field w-full"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewOpen(false)}
              className="btn btn--secondary btn--sm cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={busyAction}
              className="btn btn--primary btn--sm cursor-pointer"
            >
              {busyAction ? "Menyimpan..." : "Simpan & Selesaikan"}
            </button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}
