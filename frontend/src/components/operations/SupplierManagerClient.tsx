"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash, SlidersHorizontal, Package, PencilSimple } from "@phosphor-icons/react";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { DialogModal } from "@/components/ui/DialogModal";
import { clientApiFetch } from "@/lib/client-api";
import { formatRupiah } from "@/lib/validators";

interface SupplierItem {
  id: string;
  nama: string;
  bahanUtama: string;
  hargaPerUnit: number;
  kualitasSkor: number;
  waktuKirimHari: number;
  tersedia: boolean;
  kontak: string;
}

export function SupplierManagerClient({ suppliers }: { suppliers: SupplierItem[] }) {
  const router = useRouter();
  const [nama, setNama] = React.useState("");
  const [bahanUtama, setBahanUtama] = React.useState("");
  const [hargaPerUnit, setHargaPerUnit] = React.useState("");
  const [kualitasSkor, setKualitasSkor] = React.useState("4.5");
  const [waktuKirimHari, setWaktuKirimHari] = React.useState("2");
  const [kontak, setKontak] = React.useState("");
  const [tersedia, setTersedia] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Edit supplier modal state
  const [editingSup, setEditingSup] = React.useState<SupplierItem | null>(null);
  const [editNama, setEditNama] = React.useState("");
  const [editBahan, setEditBahan] = React.useState("");
  const [editHarga, setEditHarga] = React.useState("");
  const [editKualitas, setEditKualitas] = React.useState("");
  const [editWaktu, setEditWaktu] = React.useState("");
  const [editKontak, setEditKontak] = React.useState("");
  const [editTersedia, setEditTersedia] = React.useState(true);
  const [savingEdit, setSavingEdit] = React.useState(false);
  const [editError, setEditError] = React.useState<string | null>(null);

  function validateSupplierInputs(
    supNama: string,
    harga: number,
    kualitas: number,
    waktu: number
  ): string | null {
    if (supNama.trim().length < 2 || !Number.isFinite(harga) || harga <= 0) {
      return "Isi nama supplier minimal 2 karakter dan harga satuan lebih dari Rp 0.";
    }
    if (!Number.isFinite(kualitas) || kualitas < 1 || kualitas > 5) {
      return "Skor kualitas supplier harus berada di rentang 1 sampai 5.";
    }
    if (!Number.isFinite(waktu) || waktu < 1 || waktu > 60) {
      return "Waktu kirim minimal 1 hari (maksimal 60 hari).";
    }
    return null;
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const harga = Number(hargaPerUnit);
    const kualitas = Number(kualitasSkor);
    const waktu = Number(waktuKirimHari);
    const validationErr = validateSupplierInputs(nama, harga, kualitas, waktu);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    setSaving(true);
    try {
      await clientApiFetch(
        "/api/umkm/supplier",
        {
          method: "POST",
          body: JSON.stringify({
            nama,
            bahanUtama: bahanUtama || "Bahan baku dan kemasan",
            hargaPerUnit: harga,
            kualitasSkor: kualitas,
            waktuKirimHari: waktu,
            tersedia,
            kontak: kontak || "081200000000",
          }),
        },
        "Gagal menyimpan supplier."
      );
      setNama("");
      setBahanUtama("");
      setHargaPerUnit("");
      setKontak("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan supplier.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleAvailability(id: string, nextVal: boolean) {
    setError(null);
    try {
      await clientApiFetch(
        `/api/umkm/supplier/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ id, tersedia: nextVal }),
        },
        "Gagal memperbarui ketersediaan supplier."
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memperbarui ketersediaan supplier.");
    }
  }

  function openEditSupplier(sup: SupplierItem) {
    setEditError(null);
    setEditingSup(sup);
    setEditNama(sup.nama);
    setEditBahan(sup.bahanUtama);
    setEditHarga(String(sup.hargaPerUnit));
    setEditKualitas(String(sup.kualitasSkor));
    setEditWaktu(String(sup.waktuKirimHari));
    setEditKontak(sup.kontak);
    setEditTersedia(sup.tersedia);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingSup) return;
    setEditError(null);
    const harga = Number(editHarga);
    const kualitas = Number(editKualitas);
    const waktu = Number(editWaktu);
    const validationErr = validateSupplierInputs(editNama, harga, kualitas, waktu);
    if (validationErr) {
      setEditError(validationErr);
      return;
    }

    setSavingEdit(true);
    try {
      await clientApiFetch(
        `/api/umkm/supplier/${encodeURIComponent(editingSup.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            id: editingSup.id,
            nama: editNama.trim(),
            bahanUtama: editBahan.trim() || "Bahan baku dan kemasan",
            hargaPerUnit: harga,
            kualitasSkor: kualitas,
            waktuKirimHari: waktu,
            kontak: editKontak.trim() || editingSup.kontak,
            tersedia: editTersedia,
          }),
        },
        "Gagal memperbarui data supplier."
      );
      setEditingSup(null);
      router.refresh();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Gagal memperbarui data supplier.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await clientApiFetch(
        `/api/umkm/supplier/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Gagal menghapus supplier."
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus supplier.");
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-5">
        <div className="space-y-1">
          <h2 className="title-2 text-[var(--color-ink)]">
            Siap Membandingkan {suppliers.length} Alternatif Supplier
          </h2>
          <p className="body-6 text-[var(--color-ink-2)]">
            Gunakan mesin SAW bersama untuk melihat rekomendasi supplier terbaik berdasar harga,
            kualitas, dan waktu pengiriman.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button href="/umkm/stok" variant="secondary" size="md">
            <Package size={18} weight="regular" aria-hidden="true" />
            <span>Buka Estimasi Stok</span>
          </Button>
          <Button href="/umkm/supplier/rekomendasi" variant="primary" size="md">
            <SlidersHorizontal size={18} weight="regular" aria-hidden="true" />
            <span>Hitung Rekomendasi Supplier (SAW)</span>
          </Button>
        </div>
      </div>

      {/* Add Supplier Form */}
      <form
        onSubmit={handleAdd}
        className="surface-elevated p-6 space-y-4"
      >
        <h2 className="title-2 text-[var(--color-ink)]">Tambah Alternatif Supplier</h2>
        {error && (
          <p role="alert" className="body-6 text-[var(--color-error)]">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field id="sup-nama" label="Nama supplier" required>
            {(props) => (
              <input
                {...props}
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: CV Kemas Kraft"
                className="input-field"
              />
            )}
          </Field>
          <Field id="sup-bahan" label="Bahan atau barang utama" required>
            {(props) => (
              <input
                {...props}
                value={bahanUtama}
                onChange={(e) => setBahanUtama(e.target.value)}
                placeholder="Pouch kraft dan gelas cup"
                className="input-field"
              />
            )}
          </Field>
          <Field id="sup-kontak" label="Nomor kontak supplier">
            {(props) => (
              <input
                {...props}
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
                placeholder="0813xxxx"
                className="input-field"
              />
            )}
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field id="sup-harga" label="Harga per unit (Rp - Cost)" required>
            {(props) => (
              <input
                {...props}
                type="number"
                min={1}
                value={hargaPerUnit}
                onChange={(e) => setHargaPerUnit(e.target.value)}
                placeholder="1350"
                className="input-field"
              />
            )}
          </Field>
          <Field id="sup-kualitas" label="Skor kualitas 1–5 (Benefit)" required>
            {(props) => (
              <input
                {...props}
                type="number"
                step="0.1"
                min={1}
                max={5}
                value={kualitasSkor}
                onChange={(e) => setKualitasSkor(e.target.value)}
                className="input-field"
              />
            )}
          </Field>
          <Field id="sup-kirim" label="Waktu kirim (hari - Cost)" required>
            {(props) => (
              <input
                {...props}
                type="number"
                min={1}
                max={30}
                value={waktuKirimHari}
                onChange={(e) => setWaktuKirimHari(e.target.value)}
                className="input-field"
              />
            )}
          </Field>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <label className="inline-flex items-center gap-2.5 cursor-pointer body-5 text-[var(--color-ink)]">
            <input
              type="checkbox"
              checked={tersedia}
              onChange={(e) => setTersedia(e.target.checked)}
              className="h-5 w-5 accent-[var(--color-accent)]"
            />
            <span>Stok dan jadwal kirim tersedia minggu ini (syarat wajib penyaringan)</span>
          </label>

          <Button type="submit" variant="primary" loading={saving}>
            <Plus size={16} weight="regular" aria-hidden="true" />
            <span>{saving ? "Menyimpan..." : "Tambah Supplier"}</span>
          </Button>
        </div>
      </form>

      {/* Supplier Table */}
      <section className="rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper)] overflow-hidden">
        <div className="p-5 border-b border-[var(--color-rule)]">
          <h2 className="title-2 text-[var(--color-ink)]">Daftar Alternatif Supplier</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] caption-4">
                <th className="py-3 px-4 font-medium">Supplier</th>
                <th className="py-3 px-4 font-medium">Harga (Cost)</th>
                <th className="py-3 px-4 font-medium">Kualitas (Benefit)</th>
                <th className="py-3 px-4 font-medium">Kirim (Cost)</th>
                <th className="py-3 px-4 font-medium">Ketersediaan</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)] body-6">
              {suppliers.map((sup) => (
                <tr key={sup.id}>
                  <td className="py-3.5 px-4">
                    <p className="body-4 text-[var(--color-ink)]">{sup.nama}</p>
                    <p className="caption-4">{sup.bahanUtama}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono num">{formatRupiah(sup.hargaPerUnit)}</td>
                  <td className="py-3.5 px-4 font-mono num">{sup.kualitasSkor.toFixed(1)} / 5</td>
                  <td className="py-3.5 px-4 font-mono num">{sup.waktuKirimHari} hari</td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(sup.id, !sup.tersedia)}
                      className={
                        sup.tersedia
                          ? "px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 cursor-pointer"
                          : "px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-error-subtle)] text-[var(--color-error)] caption-4 cursor-pointer"
                      }
                    >
                      {sup.tersedia ? "Tersedia" : "Kosong (Gugur)"}
                    </button>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditSupplier(sup)}
                        aria-label={`Ubah supplier ${sup.nama}`}
                        className="btn btn--secondary btn--sm hit-target"
                      >
                        <PencilSimple size={15} weight="regular" aria-hidden="true" />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(sup.id)}
                        aria-label={`Hapus supplier ${sup.nama}`}
                        className="btn btn--danger btn--sm hit-target"
                      >
                        <Trash size={15} weight="regular" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] flex justify-end">
          <Link href="/umkm/supplier/rekomendasi" className="body-4 text-[var(--color-accent)] hover:underline">
            Lanjut ke Perhitungan Rekomendasi SAW Supplier
          </Link>
        </div>
      </section>

      {/* Edit Supplier Modal */}
      <DialogModal
        open={Boolean(editingSup)}
        onClose={() => setEditingSup(null)}
        title="Ubah Data Supplier"
        description="Perbarui harga satuan, skor kualitas, waktu kirim, atau ketersediaan agar kalkulasi SAW tetap akurat."
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          {editError && (
            <p role="alert" className="body-6 text-[var(--color-error)]">
              {editError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field id="edit-sup-nama" label="Nama supplier" required>
              {(props) => (
                <input
                  {...props}
                  value={editNama}
                  onChange={(e) => setEditNama(e.target.value)}
                  className="input-field"
                />
              )}
            </Field>
            <Field id="edit-sup-bahan" label="Bahan atau barang utama" required>
              {(props) => (
                <input
                  {...props}
                  value={editBahan}
                  onChange={(e) => setEditBahan(e.target.value)}
                  className="input-field"
                />
              )}
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field id="edit-sup-harga" label="Harga per unit (Rp)" required>
              {(props) => (
                <input
                  {...props}
                  type="number"
                  min={1}
                  value={editHarga}
                  onChange={(e) => setEditHarga(e.target.value)}
                  className="input-field"
                />
              )}
            </Field>
            <Field id="edit-sup-kualitas" label="Skor kualitas (1–5)" required>
              {(props) => (
                <input
                  {...props}
                  type="number"
                  step="0.1"
                  min={1}
                  max={5}
                  value={editKualitas}
                  onChange={(e) => setEditKualitas(e.target.value)}
                  className="input-field"
                />
              )}
            </Field>
            <Field id="edit-sup-waktu" label="Waktu kirim (hari)" required>
              {(props) => (
                <input
                  {...props}
                  type="number"
                  min={1}
                  max={60}
                  value={editWaktu}
                  onChange={(e) => setEditWaktu(e.target.value)}
                  className="input-field"
                />
              )}
            </Field>
          </div>
          <Field id="edit-sup-kontak" label="Nomor kontak supplier">
            {(props) => (
              <input
                {...props}
                value={editKontak}
                onChange={(e) => setEditKontak(e.target.value)}
                className="input-field"
              />
            )}
          </Field>
          <label className="inline-flex items-center gap-2.5 cursor-pointer body-5 text-[var(--color-ink)]">
            <input
              type="checkbox"
              checked={editTersedia}
              onChange={(e) => setEditTersedia(e.target.checked)}
              className="h-5 w-5 accent-[var(--color-accent)]"
            />
            <span>Stok dan jadwal kirim tersedia minggu ini</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditingSup(null)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={savingEdit}>
              {savingEdit ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </DialogModal>
    </div>
  );
}

