"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Clock, MapPin, PaperPlaneTilt } from "@phosphor-icons/react";
import type { ApiOpenBriefForKreator, ApiPenawaranJasa } from "@/lib/api-client";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { DialogModal } from "@/components/ui/DialogModal";

interface KreatorOpenBriefsClientProps {
  openBriefs: ApiOpenBriefForKreator[];
  myProposals: ApiPenawaranJasa[];
}

export function KreatorOpenBriefsClient({
  openBriefs,
  myProposals,
}: KreatorOpenBriefsClientProps) {
  const router = useRouter();
  const [tab, setTab] = React.useState<"terbuka" | "lamaran">("terbuka");
  const [selectedBrief, setSelectedBrief] = React.useState<ApiOpenBriefForKreator | null>(null);
  const [hargaTawaran, setHargaTawaran] = React.useState("");
  const [estimasiHari, setEstimasiHari] = React.useState("");
  const [pesanProposal, setPesanProposal] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  function openBidModal(brief: ApiOpenBriefForKreator) {
    setSelectedBrief(brief);
    setHargaTawaran(String(Math.max(50000, Math.round(brief.anggaranMaks * 0.9))));
    setEstimasiHari(String(Math.max(1, brief.tenggatHari)));
    setPesanProposal("");
    setFeedback(null);
  }

  async function handleSubmitBid(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBrief) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        "/api/v1/kreator/penawaran",
        {
          method: "POST",
          body: JSON.stringify({
            permintaanId: selectedBrief.id,
            hargaTawaran: Number(hargaTawaran),
            estimasiHari: Number(estimasiHari),
            pesanProposal: pesanProposal.trim(),
          }),
        },
        "Gagal mengirim proposal penawaran."
      );
      setSelectedBrief(null);
      setFeedback({ type: "ok", text: "Proposal berhasil dikirim ke UMKM!" });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengirim proposal.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("terbuka")}
          className={cn(
            "min-h-[40px] px-4 rounded-full text-xs font-bold border cursor-pointer",
            tab === "terbuka"
              ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
              : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
          )}
        >
          Bursa Brief Terbuka ({openBriefs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("lamaran")}
          className={cn(
            "min-h-[40px] px-4 rounded-full text-xs font-bold border cursor-pointer",
            tab === "lamaran"
              ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
              : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
          )}
        >
          Riwayat Lamaran Saya ({myProposals.length})
        </button>
      </div>

      {feedback && (
        <p
          role={feedback.type === "err" ? "alert" : "status"}
          className={cn(
            "p-3.5 rounded-xl border text-xs font-semibold",
            feedback.type === "err"
              ? "border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)]"
              : "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
          )}
        >
          {feedback.text}
        </p>
      )}

      {tab === "terbuka" ? (
        openBriefs.length === 0 ? (
          <BentoCard className="p-8 text-center body-6 text-[var(--color-muted)]">
            Belum ada brief terbuka dari UMKM saat ini. Cek kembali nanti!
          </BentoCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {openBriefs.map((brief) => (
              <BentoCard key={brief.id} as="article" className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-[11px] font-bold">
                      {brief.kategoriJasa}
                    </span>
                    <span className="caption-4 text-[var(--color-muted)] inline-flex items-center gap-1">
                      <Clock size={13} weight="bold" />
                      Maks {brief.tenggatHari} hari
                    </span>
                  </div>
                  <h3 className="title-3 text-[var(--color-ink)]">
                    {brief.umkm?.namaUsaha || "UMKM Lokal"}
                  </h3>
                  {brief.umkm?.lokasi?.nama && (
                    <p className="caption-4 text-[var(--color-muted)] inline-flex items-center gap-1">
                      <MapPin size={13} weight="fill" /> {brief.umkm.lokasi.nama}
                    </p>
                  )}
                  <p className="body-6 text-[var(--color-ink-2)]">{brief.deskripsi}</p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--color-rule)]">
                  <div>
                    <p className="text-[11px] text-[var(--color-muted)]">Anggaran UMKM</p>
                    <p className="body-4 font-extrabold text-[var(--color-ink)] num">
                      {formatRupiah(brief.anggaranMaks)}
                    </p>
                  </div>

                  {brief.sudahMenawar ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--color-success-subtle)] text-[var(--color-success)] text-xs font-bold">
                      <CheckCircle size={14} weight="fill" />
                      Sudah Melamar ({brief.statusPenawaran || "MENUNGGU"})
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openBidModal(brief)}
                      className="btn btn--primary btn--sm cursor-pointer"
                    >
                      <PaperPlaneTilt size={14} weight="fill" aria-hidden="true" />
                      <span>Kirim Proposal</span>
                    </button>
                  )}
                </div>
              </BentoCard>
            ))}
          </div>
        )
      ) : myProposals.length === 0 ? (
        <BentoCard className="p-8 text-center body-6 text-[var(--color-muted)]">
          Anda belum pernah mengirim proposal ke brief UMKM.
        </BentoCard>
      ) : (
        <div className="space-y-3">
          {myProposals.map((offer) => (
            <BentoCard key={offer.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="body-4 font-bold text-[var(--color-ink)]">
                    {offer.permintaan?.umkm?.namaUsaha || "Brief UMKM"} —{" "}
                    {offer.permintaan?.kategoriJasa || "Jasa Kreatif"}
                  </p>
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-[11px] font-bold">
                    {offer.status}
                  </span>
                </div>
                <p className="body-6 text-[var(--color-ink-2)]">{offer.pesanProposal}</p>
              </div>
              <div className="sm:text-right shrink-0">
                <p className="body-4 font-extrabold text-[var(--color-accent)] num">
                  {formatRupiah(offer.hargaTawaran)}
                </p>
                <p className="caption-4 text-[var(--color-muted)] num">{offer.estimasiHari} hari</p>
              </div>
            </BentoCard>
          ))}
        </div>
      )}

      <DialogModal
        open={Boolean(selectedBrief)}
        onClose={() => setSelectedBrief(null)}
        title="Kirim Proposal Penawaran"
        description={
          selectedBrief
            ? `Untuk ${selectedBrief.umkm?.namaUsaha || "UMKM"} — ${selectedBrief.kategoriJasa} (Anggaran ${formatRupiah(selectedBrief.anggaranMaks)})`
            : undefined
        }
      >
        <form onSubmit={handleSubmitBid} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="bid-harga" className="body-5 font-semibold text-[var(--color-ink)] block">
                Harga Penawaran (Rp)
              </label>
              <input
                id="bid-harga"
                type="number"
                min={25000}
                step={5000}
                required
                value={hargaTawaran}
                onChange={(e) => setHargaTawaran(e.target.value)}
                className="input-field w-full num"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="bid-hari" className="body-5 font-semibold text-[var(--color-ink)] block">
                Estimasi Selesai (Hari)
              </label>
              <input
                id="bid-hari"
                type="number"
                min={1}
                max={30}
                required
                value={estimasiHari}
                onChange={(e) => setEstimasiHari(e.target.value)}
                className="input-field w-full num"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bid-pesan" className="body-5 font-semibold text-[var(--color-ink)] block">
              Pesan Proposal &amp; Rincian Deliverables
            </label>
            <textarea
              id="bid-pesan"
              rows={3}
              required
              value={pesanProposal}
              onChange={(e) => setPesanProposal(e.target.value)}
              placeholder="Jelaskan pendekatan kerja, jumlah file hasil akhir, dan jatah revisi Anda."
              className="input-field w-full"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedBrief(null)}
              className="btn btn--secondary btn--sm cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn--primary btn--sm cursor-pointer"
            >
              {submitting ? "Mengirim..." : "Kirim Proposal Sekarang"}
            </button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}
