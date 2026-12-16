"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Clock, PencilSimple, Plus, Repeat, Trash } from "@phosphor-icons/react";
import type { ApiLayananKreator } from "@/lib/api-client";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";

interface KreatorGigsClientProps {
  initialItems: ApiLayananKreator[];
}

export function KreatorGigsClient({ initialItems }: KreatorGigsClientProps) {
  const router = useRouter();
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [judul, setJudul] = React.useState("");
  const [deskripsi, setDeskripsi] = React.useState("");
  const [deliverables, setDeliverables] = React.useState("");
  const [harga, setHarga] = React.useState("200000");
  const [estimasiHari, setEstimasiHari] = React.useState("3");
  const [jumlahRevisi, setJumlahRevisi] = React.useState("2");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  function startEdit(item: ApiLayananKreator) {
    setEditingId(item.id);
    setJudul(item.judul);
    setDeskripsi(item.deskripsi);
    setDeliverables(item.deliverables);
    setHarga(String(item.harga));
    setEstimasiHari(String(item.estimasiHari));
    setJumlahRevisi(String(item.jumlahRevisi));
    setFeedback(null);
  }

  function resetForm() {
    setEditingId(null);
    setJudul("");
    setDeskripsi("");
    setDeliverables("");
    setHarga("200000");
    setEstimasiHari("3");
    setJumlahRevisi("2");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const payload = {
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        deliverables: deliverables.trim(),
        harga: Number(harga),
        estimasiHari: Number(estimasiHari),
        jumlahRevisi: Number(jumlahRevisi),
      };
      if (editingId) {
        await clientApiFetch(
          `/api/v1/kreator/layanan/${encodeURIComponent(editingId)}`,
          { method: "PATCH", body: JSON.stringify(payload) },
          "Gagal memperbarui paket jasa."
        );
        setFeedback({ type: "ok", text: "Paket jasa berhasil diperbarui." });
      } else {
        await clientApiFetch(
          "/api/v1/kreator/layanan",
          { method: "POST", body: JSON.stringify(payload) },
          "Gagal menambah paket jasa."
        );
        setFeedback({ type: "ok", text: "Paket jasa baru berhasil diterbitkan ke katalog." });
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan paket jasa.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(item: ApiLayananKreator) {
    setBusy(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        `/api/v1/kreator/layanan/${encodeURIComponent(item.id)}`,
        { method: "PATCH", body: JSON.stringify({ aktif: !item.aktif }) },
        "Gagal mengubah status tayang."
      );
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal mengubah status.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    setBusy(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        `/api/v1/kreator/layanan/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Gagal menghapus paket jasa."
      );
      setFeedback({ type: "ok", text: "Paket jasa berhasil dihapus." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menghapus paket jasa.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <BentoCard className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="title-2 text-[var(--color-ink)]">
            {editingId ? "Ubah Paket Jasa" : "Tambah Paket Jasa Baru (Gig)"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-[var(--color-accent)] underline cursor-pointer"
            >
              Batal Ubah
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5 md:col-span-2">
              <label htmlFor="gig-judul" className="body-5 font-semibold text-[var(--color-ink)] block">
                Judul Paket Jasa
              </label>
              <input
                id="gig-judul"
                type="text"
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Foto Katalog 10 Menu Kuliner & Minuman"
                className="input-field w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="gig-deskripsi" className="body-5 font-semibold text-[var(--color-ink)] block">
                Deskripsi Singkat
              </label>
              <textarea
                id="gig-deskripsi"
                rows={3}
                required
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Jelaskan untuk UMKM jenis apa paket ini paling cocok."
                className="input-field w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="gig-deliverables" className="body-5 font-semibold text-[var(--color-ink)] block">
                Hasil yang Didapat UMKM (Deliverables)
              </label>
              <textarea
                id="gig-deliverables"
                rows={3}
                required
                value={deliverables}
                onChange={(e) => setDeliverables(e.target.value)}
                placeholder="Contoh: 10 foto edit natural, rasio 1:1 & 4:5, kirim via Google Drive"
                className="input-field w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="gig-harga" className="body-5 font-semibold text-[var(--color-ink)] block">
                Harga Paket (Rp)
              </label>
              <input
                id="gig-harga"
                type="number"
                min={25000}
                step={5000}
                required
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
                className="input-field w-full num"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="gig-hari" className="body-5 font-semibold text-[var(--color-ink)] block">
                Estimasi Pengerjaan (Hari)
              </label>
              <input
                id="gig-hari"
                type="number"
                min={1}
                max={30}
                required
                value={estimasiHari}
                onChange={(e) => setEstimasiHari(e.target.value)}
                className="input-field w-full num"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="gig-revisi" className="body-5 font-semibold text-[var(--color-ink)] block">
                Batas Revisi
              </label>
              <input
                id="gig-revisi"
                type="number"
                min={0}
                max={10}
                required
                value={jumlahRevisi}
                onChange={(e) => setJumlahRevisi(e.target.value)}
                className="input-field w-full num"
              />
            </div>
          </div>

          {feedback && (
            <p
              role={feedback.type === "err" ? "alert" : "status"}
              className={cn(
                "p-3 rounded-xl border text-xs font-semibold",
                feedback.type === "err"
                  ? "border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)]"
                  : "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
              )}
            >
              {feedback.text}
            </p>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={busy} className="btn btn--primary btn--md cursor-pointer">
              {editingId ? (
                <CheckCircle size={16} weight="fill" aria-hidden="true" />
              ) : (
                <Plus size={16} weight="bold" aria-hidden="true" />
              )}
              <span>{busy ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Terbitkan Paket Jasa"}</span>
            </button>
          </div>
        </form>
      </BentoCard>

      {/* Daftar Paket Jasa */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {initialItems.map((item) => (
          <BentoCard key={item.id} as="article" className="p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <h3 className="title-3 text-[var(--color-ink)]">{item.judul}</h3>
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0",
                    item.aktif
                      ? "bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                      : "bg-[var(--color-paper-2)] text-[var(--color-muted)]"
                  )}
                >
                  {item.aktif ? "Tayang" : "Nonaktif"}
                </span>
              </div>
              <p className="body-6 text-[var(--color-ink-2)]">{item.deskripsi}</p>
              <p className="caption-4 bg-[var(--color-paper-2)] p-2.5 rounded-lg text-[var(--color-ink)]">
                <strong>Deliverables:</strong> {item.deliverables}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--color-muted)] pt-1">
                <span className="font-extrabold text-[var(--color-accent)] text-sm num">
                  {formatRupiah(item.harga)}
                </span>
                <span className="inline-flex items-center gap-1 num">
                  <Clock size={13} weight="bold" /> {item.estimasiHari} hari
                </span>
                <span className="inline-flex items-center gap-1 num">
                  <Repeat size={13} weight="bold" /> {item.jumlahRevisi}x revisi
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[var(--color-rule)]">
              <button
                type="button"
                disabled={busy}
                onClick={() => startEdit(item)}
                className="btn btn--secondary btn--sm cursor-pointer"
              >
                <PencilSimple size={14} weight="bold" />
                <span>Ubah</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleToggle(item)}
                className="btn btn--secondary btn--sm cursor-pointer"
              >
                <span>{item.aktif ? "Nonaktifkan" : "Aktifkan"}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDelete(item.id)}
                className="btn btn--danger btn--sm cursor-pointer"
              >
                <Trash size={14} weight="regular" />
                <span>Hapus</span>
              </button>
            </div>
          </BentoCard>
        ))}
      </div>
    </div>
  );
}
