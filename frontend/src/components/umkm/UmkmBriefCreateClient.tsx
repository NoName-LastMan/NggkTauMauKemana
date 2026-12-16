"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lightning, PaperPlaneTilt } from "@phosphor-icons/react";
import type { ApiKategori } from "@/lib/api-client";
import { clientApiFetch } from "@/lib/client-api";
import { BentoCard } from "@/components/ui/BentoDashboardWidgets";

interface UmkmBriefCreateClientProps {
  categories: ApiKategori[];
  initialKategori?: string;
  initialAnggaran?: string;
  initialTenggat?: string;
}

const BRIEF_TEMPLATES = [
  {
    id: "foto-menu",
    label: "Foto 10 Menu Produk",
    kategori: "Foto Produk",
    anggaran: "220000",
    tenggat: "4",
    deskripsi:
      "Butuh foto 10 menu produk unggulan dengan pencahayaan alami dan latar rapi, siap unggah ke katalog WhatsApp dan Instagram.",
  },
  {
    id: "logo-kemasan",
    label: "Desain Logo & Kemasan",
    kategori: "Desain Logo & Kemasan",
    anggaran: "275000",
    tenggat: "4",
    deskripsi:
      "Perancangan logo ringkas dan desain stiker/pouch kemasan siap cetak (PDF & PNG) agar produk lebih dipercaya pembeli.",
  },
  {
    id: "reels-promo",
    label: "3 Video Reels Promosi",
    kategori: "Konten Promosi",
    anggaran: "250000",
    tenggat: "5",
    deskripsi:
      "Produksi 3 video pendek vertikal (15-30 detik) menyoroti proses pembuatan dan keunggulan produk lengkap dengan draf caption.",
  },
  {
    id: "katalog-qr",
    label: "Katalog Digital & Menu QR",
    kategori: "Katalog & Profil Digital",
    anggaran: "210000",
    tenggat: "3",
    deskripsi:
      "Pembuatan katalog PDF mobile-friendly untuk daftar harga produk lengkap dengan desain poster QR meja kasir.",
  },
] as const;

export function UmkmBriefCreateClient({
  categories,
  initialKategori,
  initialAnggaran,
  initialTenggat,
}: UmkmBriefCreateClientProps) {
  const router = useRouter();
  const matchedInitialKat = React.useMemo(() => {
    if (!initialKategori) return categories[0]?.nama || "Foto Produk";
    const lower = initialKategori.toLowerCase();
    const found = categories.find(
      (c) => c.slug.toLowerCase() === lower || c.nama.toLowerCase().includes(lower)
    );
    return found?.nama || initialKategori;
  }, [categories, initialKategori]);

  const [kategoriJasa, setKategoriJasa] = React.useState(matchedInitialKat);
  const [deskripsi, setDeskripsi] = React.useState("");
  const [anggaranMaks, setAnggaranMaks] = React.useState(initialAnggaran || "250000");
  const [tenggatHari, setTenggatHari] = React.useState(initialTenggat || "4");
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  function applyTemplate(tpl: (typeof BRIEF_TEMPLATES)[number]) {
    const found = categories.find(
      (c) => c.nama.toLowerCase() === tpl.kategori.toLowerCase()
    );
    setKategoriJasa(found?.nama || tpl.kategori);
    setAnggaranMaks(tpl.anggaran);
    setTenggatHari(tpl.tenggat);
    setDeskripsi(tpl.deskripsi);
    setErrorMsg(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const budget = Number(anggaranMaks);
    const days = Number(tenggatHari);
    if (deskripsi.trim().length < 15) {
      setErrorMsg("Tuliskan deskripsi kebutuhan minimal 15 karakter agar kreator paham ruang lingkupnya.");
      return;
    }
    if (!Number.isFinite(budget) || budget < 50000) {
      setErrorMsg("Masukkan anggaran maksimal minimal Rp 50.000.");
      return;
    }
    if (!Number.isFinite(days) || days < 1 || days > 60) {
      setErrorMsg("Target tenggat hari harus antara 1 sampai 60 hari.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const { data } = await clientApiFetch<{ id: string }>(
        "/api/v1/umkm/permintaan-jasa",
        {
          method: "POST",
          body: JSON.stringify({
            kategoriJasa,
            deskripsi: deskripsi.trim(),
            anggaranMaks: Math.round(budget),
            tenggatHari: Math.round(days),
          }),
        },
        "Gagal mengirim brief kebutuhan jasa."
      );
      router.push(`/umkm/brief/${data.id}`);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal membuat brief.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/umkm/brief"
          className="inline-flex items-center gap-1.5 body-5 text-[var(--color-ink-2)] hover:text-[var(--color-accent)] no-underline"
        >
          <ArrowLeft size={15} weight="bold" aria-hidden="true" />
          <span>Kembali ke Daftar Brief</span>
        </Link>
      </div>

      {/* Template Cepat 1-Klik */}
      <BentoCard className="p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-accent)]">
          <Lightning size={15} weight="fill" aria-hidden="true" />
          <span>Isi Cepat dari Template Populer</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {BRIEF_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="text-left p-3 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)] hover:border-[var(--color-accent)] transition-colors cursor-pointer space-y-1"
            >
              <p className="body-5 font-bold text-[var(--color-ink)]">{tpl.label}</p>
              <p className="caption-4 text-[var(--color-muted)]">{tpl.kategori}</p>
            </button>
          ))}
        </div>
      </BentoCard>

      {/* Form Brief */}
      <BentoCard className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="brief-kategori" className="body-5 font-semibold text-[var(--color-ink)] block">
                Kategori Jasa Dibutuhkan
              </label>
              <select
                id="brief-kategori"
                value={kategoriJasa}
                onChange={(e) => setKategoriJasa(e.target.value)}
                className="input-field w-full"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.nama}>
                    {cat.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-anggaran" className="body-5 font-semibold text-[var(--color-ink)] block">
                Anggaran Maksimal (Rp)
              </label>
              <input
                id="brief-anggaran"
                type="number"
                min={50000}
                step={10000}
                value={anggaranMaks}
                onChange={(e) => setAnggaranMaks(e.target.value)}
                className="input-field w-full num"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="brief-tenggat" className="body-5 font-semibold text-[var(--color-ink)] block">
                Target Tenggat (Hari)
              </label>
              <input
                id="brief-tenggat"
                type="number"
                min={1}
                max={60}
                value={tenggatHari}
                onChange={(e) => setTenggatHari(e.target.value)}
                className="input-field w-full num"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="brief-deskripsi" className="body-5 font-semibold text-[var(--color-ink)] block">
              Ceritakan Kebutuhan Usahamu
            </label>
            <textarea
              id="brief-deskripsi"
              rows={4}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Contoh: Saya punya 10 varian minuman kopi botol 250ml, ingin foto katalog terang natural untuk promosi Instagram dan WhatsApp."
              className="input-field w-full"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="p-3 rounded-xl border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-xs font-semibold text-[var(--color-error)]">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="caption-4 text-[var(--color-muted)]">
              Brief akan tampil di Bursa Brief Terbuka Kreator. Anda dapat membandingkan semua
              penawaran dengan metode SAW.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn--primary btn--md cursor-pointer"
            >
              <PaperPlaneTilt size={16} weight="fill" aria-hidden="true" />
              <span>{submitting ? "Menerbitkan Brief..." : "Terbitkan Brief Kebutuhan"}</span>
            </button>
          </div>
        </form>
      </BentoCard>
    </div>
  );
}
