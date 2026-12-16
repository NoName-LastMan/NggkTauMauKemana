"use client";

import * as React from "react";
import { Copy, Printer, ShieldCheck, WhatsappLogo } from "@phosphor-icons/react";
import type { ApiPermintaanJasa } from "@/lib/api-client";
import {
  buildAgreementWhatsAppHref,
  buildOrderWhatsAppMessage,
  resolveAgreedTerms,
} from "@/lib/saw/agreement";
import { formatRupiah } from "@/lib/validators";
import { DialogModal } from "@/components/ui/DialogModal";

interface AgreementPrintModalProps {
  open: boolean;
  onClose: () => void;
  order: ApiPermintaanJasa | null;
  viewerRole: "UMKM" | "KREATOR";
}

export function AgreementPrintModal({
  open,
  onClose,
  order,
  viewerRole,
}: AgreementPrintModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!order) return null;

  const terms = resolveAgreedTerms(order);
  const umkmNama = order.umkm?.namaUsaha || "Mitra UMKM";
  const kreatorNama = order.kreatorTerpilih?.namaStudio || "Kreator Lokal";
  const partnerContact =
    viewerRole === "UMKM"
      ? order.kreatorTerpilih?.kontak || ""
      : order.umkm?.kontak || "";
  const waMessage = buildOrderWhatsAppMessage(order, viewerRole);
  const waHref = partnerContact ? buildAgreementWhatsAppHref(partnerContact, waMessage) : "#";

  async function handleCopyWa() {
    try {
      await navigator.clipboard.writeText(waMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <DialogModal
      open={open}
      onClose={onClose}
      title="Ringkasan Kesepakatan Kerja (MoU 1-Halaman)"
      description="Dokumen acuan kerja sama langsung 0% komisi (SDG 8 — Decent Work) antara UMKM dan Kreator Lokal."
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
                Pasar Lokal Pintar &bull; Kesepakatan Kolaborasi
              </p>
              <h3 className="title-2 text-[var(--color-ink)] mt-0.5">{terms.judulKerja}</h3>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--color-success-subtle)] text-[var(--color-success)] text-xs font-bold">
              <ShieldCheck size={14} weight="fill" aria-hidden="true" />
              0% Komisi Platform
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-[var(--color-paper-2)] p-3">
              <dt className="text-xs text-[var(--color-muted)]">Pihak Pertama (UMKM)</dt>
              <dd className="font-bold text-[var(--color-ink)] mt-0.5">{umkmNama}</dd>
            </div>
            <div className="rounded-lg bg-[var(--color-paper-2)] p-3">
              <dt className="text-xs text-[var(--color-muted)]">Pihak Kedua (Kreator)</dt>
              <dd className="font-bold text-[var(--color-ink)] mt-0.5">{kreatorNama}</dd>
            </div>
            <div className="rounded-lg bg-[var(--color-paper-2)] p-3">
              <dt className="text-xs text-[var(--color-muted)]">Nilai Kesepakatan</dt>
              <dd className="font-extrabold text-[var(--color-accent)] num mt-0.5">
                {formatRupiah(terms.hargaDisepakati)}
              </dd>
            </div>
            <div className="rounded-lg bg-[var(--color-paper-2)] p-3">
              <dt className="text-xs text-[var(--color-muted)]">Estimasi Pengerjaan</dt>
              <dd className="font-bold text-[var(--color-ink)] num mt-0.5">
                {terms.estimasiHari} hari kerja
              </dd>
            </div>
          </dl>

          <div className="space-y-2 text-sm">
            <div>
              <p className="text-xs font-semibold text-[var(--color-muted)]">Kebutuhan UMKM</p>
              <p className="text-[var(--color-ink)] mt-0.5">{order.deskripsi}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--color-muted)]">
                Hasil Kerja (Deliverables)
              </p>
              <p className="text-[var(--color-ink)] mt-0.5">{terms.deliverables}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--color-muted)]">Ketentuan Revisi</p>
              <p className="text-[var(--color-ink)] mt-0.5">{terms.revisiLabel}</p>
            </div>
          </div>

          <p className="text-xs text-[var(--color-muted)] border-t border-[var(--color-rule)] pt-3">
            Catatan: Pasar Lokal Pintar tidak memotong biaya atau menyimpan dana pembayaran.
            Pembayaran dan serah terima file disepakati langsung oleh kedua belah pihak.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 no-print">
          <button
            type="button"
            onClick={handleCopyWa}
            className="btn btn--secondary btn--sm cursor-pointer"
          >
            <Copy size={15} weight="regular" aria-hidden="true" />
            <span>{copied ? "Draf WA Tersalin" : "Salin Draf WA"}</span>
          </button>
          {partnerContact && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--secondary btn--sm no-underline"
            >
              <WhatsappLogo size={16} weight="fill" className="text-emerald-600" aria-hidden="true" />
              <span>Kirim via WhatsApp</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn--primary btn--sm cursor-pointer"
          >
            <Printer size={15} weight="bold" aria-hidden="true" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>
    </DialogModal>
  );
}
