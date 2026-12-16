"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Compass,
  MapPin,
  Printer,
  Star,
  WhatsappLogo,
  XCircle,
} from "@phosphor-icons/react";
import type {
  ApiHistoriKerja,
  ApiOpportunityRadarItem,
  ApiPermintaanJasa,
} from "@/lib/api-client";
import {
  buildAgreementWhatsAppHref,
  buildOrderWhatsAppMessage,
  resolveAgreedTerms,
} from "@/lib/saw/agreement";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { AgreementPrintModal } from "@/components/orders/AgreementPrintModal";

interface KreatorOrdersClientProps {
  orders: ApiPermintaanJasa[];
  history: ApiHistoriKerja[];
  opportunityRadar: ApiOpportunityRadarItem[];
}

export function KreatorOrdersClient({
  orders,
  history,
  opportunityRadar,
}: KreatorOrdersClientProps) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [mouOrder, setMouOrder] = React.useState<ApiPermintaanJasa | null>(null);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleRespond(orderId: string, aksi: "TERIMA" | "TOLAK") {
    setBusyId(orderId);
    setFeedback(null);
    try {
      const { message } = await clientApiFetch(
        `/api/v1/kreator/permintaan/${encodeURIComponent(orderId)}/tanggapan`,
        {
          method: "PATCH",
          body: JSON.stringify({ aksi }),
        },
        "Gagal memproses tanggapan pesanan."
      );
      setFeedback({
        type: "ok",
        text:
          message ||
          (aksi === "TERIMA"
            ? "Pesanan dikonfirmasi (DIKERJAKAN). Lanjutkan koordinasi lewat WhatsApp UMKM."
            : "Penunjukan ditolak."),
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal memperbarui pesanan.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daftar Pesanan Masuk */}
        <section className="lg:col-span-8 space-y-4">
          <h2 className="title-2 text-[var(--color-ink)]">
            Pesanan &amp; Penunjukan UMKM ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <BentoCard className="p-8 text-center space-y-2">
              <p className="title-3 text-[var(--color-ink)]">Belum ada pesanan masuk</p>
              <p className="body-6 text-[var(--color-muted)]">
                Pastikan paket jasamu aktif di menu Paket Jasa dan kirim proposal pada menu Cari
                Brief UMKM.
              </p>
            </BentoCard>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const terms = resolveAgreedTerms(order);
                const awaitingConfirm = order.status === "DIPILIH";
                const waHref = order.umkm?.kontak
                  ? buildAgreementWhatsAppHref(
                      order.umkm.kontak,
                      buildOrderWhatsAppMessage(order, "KREATOR")
                    )
                  : null;

                return (
                  <BentoCard key={order.id} as="article" className="p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[11px] font-bold text-[var(--color-ink-2)]">
                            {order.tipe === "PAKET_LANGSUNG" ? "Paket Langsung" : "Brief Terpilih"}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-[11px] font-bold">
                            {order.status}
                          </span>
                        </div>
                        <h3 className="title-2 text-[var(--color-ink)]">{terms.judulKerja}</h3>
                        <p className="caption-4 text-[var(--color-ink-2)]">
                          Klien: <strong>{order.umkm?.namaUsaha || "Mitra UMKM"}</strong>
                          {order.umkm?.lokasi?.nama ? ` • ${order.umkm.lokasi.nama}` : ""}
                        </p>
                        <p className="body-6 text-[var(--color-ink-2)]">{order.deskripsi}</p>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <p className="title-3 font-extrabold text-[var(--color-accent)] num">
                          {formatRupiah(terms.hargaDisepakati)}
                        </p>
                        <p className="caption-4 text-[var(--color-muted)] num">
                          {terms.estimasiHari} hari kerja
                        </p>
                      </div>
                    </div>

                    <OrderTimeline status={order.status} tipe={order.tipe} />

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[var(--color-rule)]">
                      {awaitingConfirm && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => handleRespond(order.id, "TERIMA")}
                            className="btn btn--primary btn--sm cursor-pointer"
                          >
                            <CheckCircle size={15} weight="fill" aria-hidden="true" />
                            <span>
                              {busyId === order.id ? "Memproses..." : "Konfirmasi & Kerjakan"}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => handleRespond(order.id, "TOLAK")}
                            className="btn btn--danger btn--sm cursor-pointer"
                          >
                            <XCircle size={15} weight="regular" aria-hidden="true" />
                            <span>Tolak</span>
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => setMouOrder(order)}
                        className="btn btn--secondary btn--sm cursor-pointer"
                      >
                        <Printer size={15} weight="regular" aria-hidden="true" />
                        <span>MoU 1-Halaman</span>
                      </button>

                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn--secondary btn--sm no-underline"
                        >
                          <WhatsappLogo size={15} weight="fill" className="text-emerald-600" aria-hidden="true" />
                          <span>WhatsApp UMKM</span>
                        </a>
                      )}
                    </div>
                  </BentoCard>
                );
              })}
            </div>
          )}
        </section>

        {/* Sidebar Kanan: Radar Peluang Kecamatan + Ulasan Terbaru */}
        <aside className="lg:col-span-4 space-y-5">
          <BentoCard className="p-5 space-y-3.5">
            <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
              <Compass size={18} weight="duotone" className="text-[var(--color-accent)]" />
              <h2 className="title-3 text-[var(--color-ink)]">Radar Peluang Kecamatan</h2>
            </div>
            {opportunityRadar.length === 0 ? (
              <p className="caption-4 text-[var(--color-muted)]">
                Belum ada lonjakan permintaan terbuka per kecamatan saat ini.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {opportunityRadar.map((r, idx) => (
                  <li
                    key={`${r.lokasiId}-${r.kategoriJasa}-${idx}`}
                    className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--color-ink)] inline-flex items-center gap-1">
                        <MapPin size={13} weight="fill" className="text-[var(--color-accent)]" />
                        {r.lokasiNama}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-[11px] font-bold num">
                        {r.jumlahBrief} brief
                      </span>
                    </div>
                    <p className="caption-4 text-[var(--color-ink-2)]">
                      {r.kategoriJasa} &bull; {r.kreatorAktif} kreator aktif di area ini
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </BentoCard>

          <BentoCard className="p-5 space-y-3">
            <div className="flex items-center gap-2 border-b border-[var(--color-rule)] pb-3">
              <Star size={18} weight="fill" className="text-amber-500" />
              <h2 className="title-3 text-[var(--color-ink)]">Ulasan Terakhir ({history.length})</h2>
            </div>
            {history.length === 0 ? (
              <p className="caption-4 text-[var(--color-muted)]">
                Belum ada ulasan kolaborasi tercatat.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {history.slice(0, 4).map((h) => (
                  <li
                    key={h.id}
                    className="rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--color-ink)]">
                        {h.selesai ? "Selesai" : "Batal"}
                      </span>
                      <span className="font-bold text-amber-600 num">{h.rating}/5</span>
                    </div>
                    {h.catatan && <p className="caption-4 text-[var(--color-ink-2)]">{h.catatan}</p>}
                  </li>
                ))}
              </ul>
            )}
          </BentoCard>
        </aside>
      </div>

      <AgreementPrintModal
        open={Boolean(mouOrder)}
        onClose={() => setMouOrder(null)}
        order={mouOrder}
        viewerRole="KREATOR"
      />
    </div>
  );
}
