"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Plus, Users, XCircle } from "@phosphor-icons/react";
import type { ApiPermintaanJasa } from "@/lib/api-client";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { OrderTimeline } from "@/components/orders/OrderTimeline";

interface UmkmBriefListClientProps {
  items: ApiPermintaanJasa[];
}

export function UmkmBriefListClient({ items }: UmkmBriefListClientProps) {
  const router = useRouter();
  const [tipeFilter, setTipeFilter] = React.useState<"SEMUA" | "BRIEF" | "PAKET_LANGSUNG">("BRIEF");
  const [statusFilter, setStatusFilter] = React.useState<string>("SEMUA");
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    return items.filter((item) => {
      if (tipeFilter !== "SEMUA" && (item.tipe || "BRIEF") !== tipeFilter) return false;
      if (statusFilter !== "SEMUA" && item.status !== statusFilter) return false;
      return true;
    });
  }, [items, tipeFilter, statusFilter]);

  async function handleCancel(id: string) {
    setBusyId(id);
    setErrorMsg(null);
    try {
      await clientApiFetch(
        `/api/v1/umkm/permintaan-jasa/${encodeURIComponent(id)}/batal`,
        { method: "PATCH" },
        "Gagal membatalkan brief."
      );
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membatalkan brief.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { key: "BRIEF", label: "Brief Terbuka" },
              { key: "PAKET_LANGSUNG", label: "Paket Langsung" },
              { key: "SEMUA", label: "Semua" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTipeFilter(t.key)}
              className={cn(
                "min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors",
                tipeFilter === t.key
                  ? "bg-[var(--color-accent)] text-[var(--color-accent-ink)] border-[var(--color-accent)]"
                  : "bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border-[var(--color-rule)]"
              )}
            >
              {t.label}
            </button>
          ))}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status brief"
            className="input-field min-h-[38px] py-1 text-xs w-auto"
          >
            <option value="SEMUA">Semua Status</option>
            <option value="MENINJAU">Menunggu Pelamar</option>
            <option value="DIPILIH">Menunggu Konfirmasi</option>
            <option value="DIKERJAKAN">Sedang Dikerjakan</option>
            <option value="SELESAI">Selesai</option>
            <option value="BATAL">Dibatalkan</option>
          </select>
        </div>

        <Link href="/umkm/brief/baru" className="btn btn--primary btn--sm no-underline shrink-0">
          <Plus size={15} weight="bold" aria-hidden="true" />
          <span>Buat Brief Baru</span>
        </Link>
      </div>

      {errorMsg && (
        <p role="alert" className="p-3 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-xs font-semibold text-[var(--color-error)]">
          {errorMsg}
        </p>
      )}

      {filtered.length === 0 ? (
        <BentoCard className="p-8 text-center space-y-3">
          <p className="title-3 text-[var(--color-ink)]">Belum ada brief pada filter ini</p>
          <p className="body-6 text-[var(--color-muted)]">
            Tulis brief kebutuhan foto produk, desain logo/kemasan, atau video promosi agar kreator
            lokal bisa mengirim penawaran terbaiknya.
          </p>
          <div className="pt-2">
            <Link href="/umkm/brief/baru" className="btn btn--primary btn--sm no-underline">
              Buat Brief Pertama
            </Link>
          </div>
        </BentoCard>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((item) => {
            const offerCount = item.jumlahPenawaran ?? item.penawaran?.length ?? 0;
            const canCancel = item.status === "MENINJAU" && !item.kreatorTerpilihId;
            return (
              <BentoCard key={item.id} as="article" className="p-5 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-[11px] font-bold">
                        {item.kategoriJasa}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[11px] font-semibold text-[var(--color-ink-2)]">
                        {item.status}
                      </span>
                    </div>
                    <p className="body-4 text-[var(--color-ink)] line-clamp-2">{item.deskripsi}</p>
                    <p className="caption-4 text-[var(--color-muted)] num">
                      Anggaran maks {formatRupiah(item.anggaranMaks)} &bull; Tenggat{" "}
                      {item.tenggatHari} hari
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={`/umkm/brief/${item.id}`}
                      className="btn btn--primary btn--sm no-underline"
                    >
                      <Users size={15} weight="bold" aria-hidden="true" />
                      <span>
                        {item.status === "MENINJAU"
                          ? `Bandingkan ${offerCount} Pelamar`
                          : "Buka Detail"}
                      </span>
                      <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                    </Link>
                    {canCancel && (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleCancel(item.id)}
                        className="btn btn--danger btn--sm cursor-pointer"
                      >
                        <XCircle size={15} weight="regular" aria-hidden="true" />
                        <span>{busyId === item.id ? "..." : "Batalkan"}</span>
                      </button>
                    )}
                  </div>
                </div>

                <OrderTimeline status={item.status} tipe={item.tipe} compact />
              </BentoCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
