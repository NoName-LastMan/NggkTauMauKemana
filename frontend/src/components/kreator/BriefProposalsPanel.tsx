"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, PaperPlaneTilt, WhatsappLogo } from "@phosphor-icons/react";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { Button } from "@/components/ui/Button";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah, sanitizeContactHref } from "@/lib/validators";
import type { ApiPenawaranJasa } from "@/lib/api-client";

export function BriefProposalsPanel({
  briefId,
  briefStatus,
  proposals,
}: {
  briefId: string;
  briefStatus: string;
  proposals: ApiPenawaranJasa[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleAccept(penawaranId: string) {
    setBusyId(penawaranId);
    setFeedback(null);
    setError(null);
    try {
      await clientApiFetch(
        `/api/umkm/permintaan-jasa/${encodeURIComponent(briefId)}/terima-penawaran`,
        {
          method: "POST",
          body: JSON.stringify({ penawaranId }),
        },
        "Gagal menerima penawaran kreator."
      );
      setFeedback("Penawaran kreator diterima. Silakan lanjutkan kesepakatan via WhatsApp.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memproses penerimaan penawaran.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <BentoCard as="section" aria-labelledby="proposal-masuk-heading" className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-rule)] pb-3">
        <div className="flex items-center gap-2">
          <PaperPlaneTilt size={18} weight="duotone" className="text-[var(--color-accent)]" aria-hidden="true" />
          <h2 id="proposal-masuk-heading" className="title-2 text-[var(--color-ink)]">
            Proposal Penawaran Langsung dari Kreator ({proposals.length})
          </h2>
        </div>
        <span className="caption-4">
          Alur Dua Arah: Terima proposal masuk atau bandingkan objektif lewat SAW di bawah
        </span>
      </div>

      {feedback && (
        <p role="status" className="p-3 rounded-xl border border-[var(--color-success)] bg-[var(--color-success-subtle)] caption-4 text-[var(--color-success)] font-semibold">
          {feedback}
        </p>
      )}
      {error && (
        <p role="alert" className="p-3 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-subtle)] caption-4 text-[var(--color-error)]">
          {error}
        </p>
      )}

      {proposals.length === 0 ? (
        <p className="body-6 text-[var(--color-muted)]">
          Belum ada kreator yang mengirim proposal mandiri pada brief ini. Anda dapat langsung
          memilih kandidat terbaik menggunakan studio rekomendasi SAW di bawah.
        </p>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {proposals.map((item) => {
            const canAccept = briefStatus === "MENINJAU" && item.status === "MENUNGGU";
            return (
              <li
                key={item.id}
                className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="body-4 text-[var(--color-ink)]">
                      {item.kreator?.namaStudio || "Studio Kreator"}
                    </p>
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
                      {item.status}
                    </span>
                  </div>
                  <p className="caption-4 font-mono num text-[var(--color-ink)]">
                    Tawaran {formatRupiah(item.hargaTawaran)} • Estimasi {item.estimasiHari} hari
                  </p>
                  <p className="body-6 text-[var(--color-ink-2)]">{item.pesanProposal}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-rule)]">
                  {canAccept && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      loading={busyId === item.id}
                      onClick={() => handleAccept(item.id)}
                    >
                      <CheckCircle size={15} weight="fill" aria-hidden="true" />
                      <span>Terima Proposal</span>
                    </Button>
                  )}
                  {item.kreator?.kontak && (
                    <a
                      href={sanitizeContactHref(item.kreator.kontak)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--secondary btn--sm"
                    >
                      <WhatsappLogo size={15} weight="regular" aria-hidden="true" />
                      <span>Tanya via WA</span>
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </BentoCard>
  );
}

