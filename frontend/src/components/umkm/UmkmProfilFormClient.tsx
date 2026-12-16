"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle } from "@phosphor-icons/react";
import type { ApiKategori, ApiLokasi, ApiUmkm } from "@/lib/api-client";
import { clientApiFetch } from "@/lib/client-api";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { ImageUploadInput } from "@/components/ui/ImageUploadInput";

interface UmkmProfilFormClientProps {
  umkm: ApiUmkm;
  categories: ApiKategori[];
  locations: ApiLokasi[];
}

const UMKM_IMAGE_PRESETS = [
  { label: "Kedai Kopi & Roti", value: "/images/hero-umkm-kopi.jpg" },
  { label: "Kuliner & Sambal", value: "/images/umkm-kuliner-sambal.jpg" },
  { label: "Fashion & Wastra", value: "/images/umkm-batik-tenun.jpg" },
  { label: "Kriya & Kerajinan", value: "/images/umkm-kriya-fashion.jpg" },
];

export function UmkmProfilFormClient({
  umkm,
  categories,
  locations,
}: UmkmProfilFormClientProps) {
  const router = useRouter();
  const [namaUsaha, setNamaUsaha] = React.useState(umkm.namaUsaha || "");
  const [deskripsi, setDeskripsi] = React.useState(umkm.deskripsi || "");
  const [kategoriId, setKategoriId] = React.useState(umkm.kategoriId || categories[0]?.id || "");
  const [lokasiId, setLokasiId] = React.useState(umkm.lokasiId || locations[0]?.id || "");
  const [alamatLengkap, setAlamatLengkap] = React.useState(umkm.alamatLengkap || "");
  const [kontak, setKontak] = React.useState(umkm.kontak || "");
  const [fotoSampul, setFotoSampul] = React.useState(
    umkm.fotoSampul || "/images/hero-umkm-kopi.jpg"
  );
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        "/api/v1/umkm/profil",
        {
          method: "PATCH",
          body: JSON.stringify({
            namaUsaha: namaUsaha.trim(),
            deskripsi: deskripsi.trim(),
            kategoriId,
            lokasiId,
            alamatLengkap: alamatLengkap.trim(),
            kontak: kontak.trim(),
            fotoSampul,
          }),
        },
        "Gagal menyimpan profil usaha."
      );
      setFeedback({ type: "ok", text: "Profil usaha berhasil diperbarui." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan profil usaha.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <BentoCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="umkm-nama" className="body-5 font-semibold text-[var(--color-ink)] block">
              Nama Usaha
            </label>
            <input
              id="umkm-nama"
              type="text"
              required
              value={namaUsaha}
              onChange={(e) => setNamaUsaha(e.target.value)}
              className="input-field w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="umkm-kontak" className="body-5 font-semibold text-[var(--color-ink)] block">
              Nomor WhatsApp Aktif
            </label>
            <input
              id="umkm-kontak"
              type="tel"
              required
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              className="input-field w-full"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="umkm-kategori" className="body-5 font-semibold text-[var(--color-ink)] block">
              Bidang Usaha UMKM
            </label>
            <select
              id="umkm-kategori"
              value={kategoriId}
              onChange={(e) => setKategoriId(e.target.value)}
              className="input-field w-full"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="umkm-lokasi" className="body-5 font-semibold text-[var(--color-ink)] block">
              Kecamatan / Wilayah
            </label>
            <select
              id="umkm-lokasi"
              value={lokasiId}
              onChange={(e) => setLokasiId(e.target.value)}
              className="input-field w-full"
            >
              {locations.map((lok) => (
                <option key={lok.id} value={lok.id}>
                  {lok.nama} ({lok.kota})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="umkm-alamat" className="body-5 font-semibold text-[var(--color-ink)] block">
            Alamat Usaha
          </label>
          <input
            id="umkm-alamat"
            type="text"
            value={alamatLengkap}
            onChange={(e) => setAlamatLengkap(e.target.value)}
            className="input-field w-full"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="umkm-deskripsi" className="body-5 font-semibold text-[var(--color-ink)] block">
            Deskripsi Singkat Usaha
          </label>
          <textarea
            id="umkm-deskripsi"
            rows={3}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="input-field w-full"
          />
        </div>

        <ImageUploadInput
          id="umkm-foto-sampul"
          label="Foto Profil / Sampul Usaha"
          value={fotoSampul}
          onChange={setFotoSampul}
          presets={UMKM_IMAGE_PRESETS}
        />

        {feedback && (
          <p
            role={feedback.type === "err" ? "alert" : "status"}
            className={
              feedback.type === "err"
                ? "p-3 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-xs font-semibold text-[var(--color-error)]"
                : "p-3 rounded-xl border border-[var(--color-success)] bg-[var(--color-success-subtle)] text-xs font-semibold text-[var(--color-success)]"
            }
          >
            {feedback.text}
          </p>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn btn--primary btn--md cursor-pointer">
            <CheckCircle size={16} weight="fill" aria-hidden="true" />
            <span>{saving ? "Menyimpan..." : "Simpan Profil Usaha"}</span>
          </button>
        </div>
      </form>
    </BentoCard>
  );
}
