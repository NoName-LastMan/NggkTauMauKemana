"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CheckCircle, Plus, Trash } from "@phosphor-icons/react";
import type { ApiKategori, ApiKreator, ApiLokasi, ApiPortofolio } from "@/lib/api-client";
import { clientApiFetch } from "@/lib/client-api";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";
import { ImageUploadInput } from "@/components/ui/ImageUploadInput";

interface KreatorProfileClientProps {
  kreator: ApiKreator;
  portofolio: ApiPortofolio[];
  categories: ApiKategori[];
  locations: ApiLokasi[];
}

const PORTFOLIO_IMAGE_PRESETS = [
  { label: "Sesi Foto Produk Studio", value: "/images/creator-studio-session.jpg" },
  { label: "Desain Kemasan & Label", value: "/images/creator-packaging-design.jpg" },
  { label: "Foto Menu Kopi & Roti", value: "/images/hero-umkm-kopi.jpg" },
  { label: "Foto Kriya & Wastra", value: "/images/umkm-kriya-fashion.jpg" },
];

export function KreatorProfileClient({
  kreator,
  portofolio,
  categories,
  locations,
}: KreatorProfileClientProps) {
  const router = useRouter();
  const [namaStudio, setNamaStudio] = React.useState(kreator.namaStudio || "");
  const [bio, setBio] = React.useState(kreator.bio || "");
  const [kategoriId, setKategoriId] = React.useState(kreator.kategoriId || categories[0]?.id || "");
  const [lokasiId, setLokasiId] = React.useState(kreator.lokasiId || locations[0]?.id || "");
  const [hargaMulai, setHargaMulai] = React.useState(String(kreator.hargaMulai || 150000));
  const [estimasiHari, setEstimasiHari] = React.useState(String(kreator.estimasiHari || 3));
  const [kontak, setKontak] = React.useState(kreator.kontak || "");
  const [kapasitasTersedia, setKapasitasTersedia] = React.useState(kreator.kapasitasTersedia);

  const [pfJudul, setPfJudul] = React.useState("");
  const [pfRingkasan, setPfRingkasan] = React.useState("");
  const [pfGambar, setPfGambar] = React.useState("/images/creator-studio-session.jpg");
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        "/api/v1/kreator/profil",
        {
          method: "PATCH",
          body: JSON.stringify({
            namaStudio: namaStudio.trim(),
            bio: bio.trim(),
            kategoriId,
            lokasiId,
            hargaMulai: Number(hargaMulai),
            estimasiHari: Number(estimasiHari),
            kontak: kontak.trim(),
            kapasitasTersedia,
          }),
        },
        "Gagal memperbarui profil studio."
      );
      setFeedback({ type: "ok", text: "Profil studio berhasil diperbarui." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menyimpan profil.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleAddPortfolio(e: React.FormEvent) {
    e.preventDefault();
    if (!pfJudul.trim()) return;
    setBusy(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        "/api/v1/kreator/portofolio",
        {
          method: "POST",
          body: JSON.stringify({
            judul: pfJudul.trim(),
            ringkasan: pfRingkasan.trim(),
            gambar: pfGambar,
            tahun: new Date().getFullYear(),
          }),
        },
        "Gagal menambahkan karya portofolio."
      );
      setPfJudul("");
      setPfRingkasan("");
      setFeedback({ type: "ok", text: "Karya portofolio ditambahkan." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menambahkan portofolio.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeletePortfolio(id: string) {
    setBusy(true);
    setFeedback(null);
    try {
      await clientApiFetch(
        `/api/v1/kreator/portofolio/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        "Gagal menghapus karya."
      );
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menghapus karya.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <p
          role={feedback.type === "err" ? "alert" : "status"}
          className={
            feedback.type === "err"
              ? "p-3.5 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-xs font-semibold text-[var(--color-error)]"
              : "p-3.5 rounded-xl border border-[var(--color-success)] bg-[var(--color-success-subtle)] text-xs font-semibold text-[var(--color-success)]"
          }
        >
          {feedback.text}
        </p>
      )}

      {/* Profil Studio */}
      <BentoCard className="p-6 space-y-4">
        <h2 className="title-2 text-[var(--color-ink)]">Profil Studio &amp; Kapasitas</h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="kr-nama" className="body-5 font-semibold text-[var(--color-ink)] block">
                Nama Studio / Kreator
              </label>
              <input
                id="kr-nama"
                type="text"
                required
                value={namaStudio}
                onChange={(e) => setNamaStudio(e.target.value)}
                className="input-field w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="kr-kontak" className="body-5 font-semibold text-[var(--color-ink)] block">
                Nomor WhatsApp Aktif
              </label>
              <input
                id="kr-kontak"
                type="tel"
                required
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
                className="input-field w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="kr-kat" className="body-5 font-semibold text-[var(--color-ink)] block">
                Spesialisasi Jasa
              </label>
              <select
                id="kr-kat"
                value={kategoriId}
                onChange={(e) => setKategoriId(e.target.value)}
                className="input-field w-full"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="kr-lok" className="body-5 font-semibold text-[var(--color-ink)] block">
                Kecamatan Domisili
              </label>
              <select
                id="kr-lok"
                value={lokasiId}
                onChange={(e) => setLokasiId(e.target.value)}
                className="input-field w-full"
              >
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nama} ({l.kota})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="kr-harga" className="body-5 font-semibold text-[var(--color-ink)] block">
                Tarif Mulai (Rp)
              </label>
              <input
                id="kr-harga"
                type="number"
                min={25000}
                step={5000}
                value={hargaMulai}
                onChange={(e) => setHargaMulai(e.target.value)}
                className="input-field w-full num"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="kr-hari" className="body-5 font-semibold text-[var(--color-ink)] block">
                Estimasi Rata-rata (Hari)
              </label>
              <input
                id="kr-hari"
                type="number"
                min={1}
                max={30}
                value={estimasiHari}
                onChange={(e) => setEstimasiHari(e.target.value)}
                className="input-field w-full num"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="kr-bio" className="body-5 font-semibold text-[var(--color-ink)] block">
              Bio Singkat Studio
            </label>
            <textarea
              id="kr-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input-field w-full"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[var(--color-ink)] cursor-pointer">
            <input
              type="checkbox"
              checked={kapasitasTersedia}
              onChange={(e) => setKapasitasTersedia(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            <span>Slot proyek sedang terbuka (menerima pesanan baru dari UMKM)</span>
          </label>

          <div className="flex justify-end">
            <button type="submit" disabled={busy} className="btn btn--primary btn--md cursor-pointer">
              <CheckCircle size={16} weight="fill" aria-hidden="true" />
              <span>{busy ? "Menyimpan..." : "Simpan Profil Studio"}</span>
            </button>
          </div>
        </form>
      </BentoCard>

      {/* Galeri Portofolio */}
      <BentoCard className="p-6 space-y-5">
        <h2 className="title-2 text-[var(--color-ink)]">Galeri Portofolio Karya ({portofolio.length})</h2>

        <form onSubmit={handleAddPortfolio} className="space-y-4 border-b border-[var(--color-rule)] pb-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="pf-judul" className="body-5 font-semibold text-[var(--color-ink)] block">
                Judul Karya
              </label>
              <input
                id="pf-judul"
                type="text"
                required
                value={pfJudul}
                onChange={(e) => setPfJudul(e.target.value)}
                placeholder="Contoh: Foto Menu Kopi & Kemasan Pouch"
                className="input-field w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="pf-ringkasan" className="body-5 font-semibold text-[var(--color-ink)] block">
                Ringkasan Singkat
              </label>
              <input
                id="pf-ringkasan"
                type="text"
                value={pfRingkasan}
                onChange={(e) => setPfRingkasan(e.target.value)}
                placeholder="Ceritakan konsep visual atau hasil untuk klien UMKM."
                className="input-field w-full"
              />
            </div>
          </div>

          <ImageUploadInput
            id="pf-gambar"
            label="Foto Karya Portofolio"
            value={pfGambar}
            onChange={setPfGambar}
            presets={PORTFOLIO_IMAGE_PRESETS}
          />

          <div className="flex justify-end">
            <button type="submit" disabled={busy} className="btn btn--secondary btn--sm cursor-pointer">
              <Plus size={15} weight="bold" aria-hidden="true" />
              <span>Tambah ke Portofolio</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {portofolio.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--color-rule)] overflow-hidden bg-[var(--color-paper-2)] flex flex-col justify-between"
            >
              <div>
                <div className="relative h-40 bg-[var(--color-paper-3)]">
                  <Image
                    src={item.gambar || "/images/creator-studio-session.jpg"}
                    alt={item.judul}
                    fill
                    sizes="(min-width: 1024px) 30vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-3.5 space-y-1">
                  <p className="body-5 font-bold text-[var(--color-ink)]">{item.judul}</p>
                  <p className="caption-4 text-[var(--color-ink-2)]">{item.ringkasan}</p>
                </div>
              </div>
              <div className="px-3.5 py-2.5 border-t border-[var(--color-rule)] flex items-center justify-between text-xs">
                <span className="text-[var(--color-muted)] num">{item.tahun}</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDeletePortfolio(item.id)}
                  className="inline-flex items-center gap-1 text-[var(--color-error)] font-semibold cursor-pointer"
                >
                  <Trash size={14} weight="regular" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </BentoCard>
    </div>
  );
}
