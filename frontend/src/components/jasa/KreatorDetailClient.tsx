"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  MapPin,
  Repeat,
  ShieldCheck,
  Star,
  WhatsappLogo,
} from "@phosphor-icons/react";
import type { ApiKreatorPublicDetail, ApiLayananKreator } from "@/lib/api-client";
import type { UserRole } from "@/lib/auth/session";
import { clientApiFetch } from "@/lib/client-api";

interface KreatorDetailClientProps {
  detail: ApiKreatorPublicDetail;
  userRole: UserRole | null;
  highlightedPaketId?: string;
}

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function KreatorDetailClient({
  detail,
  userRole,
  highlightedPaketId,
}: KreatorDetailClientProps) {
  const router = useRouter();
  const { kreator, totalSelesai, ulasan } = detail;
  const layananList = kreator.layanan || [];
  const portofolioList = kreator.portofolio || [];

  const [selectedPaket, setSelectedPaket] = React.useState<ApiLayananKreator | null>(() => {
    if (highlightedPaketId) {
      return layananList.find((l) => l.id === highlightedPaketId) || layananList[0] || null;
    }
    return layananList[0] || null;
  });
  const [catatan, setCatatan] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  async function handleOrderPaket(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPaket) return;
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await clientApiFetch(
        "/api/v1/umkm/permintaan-jasa",
        {
          method: "POST",
          body: JSON.stringify({
            layananId: selectedPaket.id,
            kategoriJasa: kreator.kategori?.nama || "Jasa Kreatif",
            deskripsi:
              catatan.trim() ||
              `Pesanan paket "${selectedPaket.judul}" untuk membantu usaha kami naik level.`,
          }),
        },
        "Gagal mengirim pesanan paket jasa."
      );
      setSuccessMsg("Pesanan berhasil dikirim ke kreator! Mengarahkan ke Pesanan Saya...");
      setTimeout(() => {
        router.push("/umkm");
        router.refresh();
      }, 900);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Gagal memproses pesanan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/jasa"
          className="inline-flex items-center gap-1.5 body-5 text-[var(--color-ink-2)] hover:text-[var(--color-accent)] no-underline"
        >
          <ArrowLeft size={16} weight="bold" aria-hidden="true" />
          <span>Kembali ke Katalog Jasa</span>
        </Link>
      </div>

      {/* Header Profil Kreator */}
      <div className="card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--color-accent-subtle)] text-[var(--color-accent)] text-xs font-bold">
              <ShieldCheck size={14} weight="fill" />
              Kreator Terverifikasi
            </span>
            {kreator.kategori?.nama && (
              <span className="px-2.5 py-1 rounded-full bg-[var(--color-paper-2)] text-[var(--color-ink-2)] text-xs font-semibold border border-[var(--color-rule)]">
                {kreator.kategori.nama}
              </span>
            )}
          </div>

          <h1 className="heading-2 text-[var(--color-ink)]">{kreator.namaStudio}</h1>
          <p className="body-4 text-[var(--color-ink-2)]">{kreator.bio}</p>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-[var(--color-ink-2)]">
            <span className="inline-flex items-center gap-1 font-bold text-[var(--color-ink)] num">
              <Star size={15} weight="fill" className="text-amber-500" />
              {kreator.ratingHistori.toFixed(1)} ({ulasan.length} ulasan)
            </span>
            <span className="inline-flex items-center gap-1 num">
              <CheckCircle size={15} weight="fill" className="text-emerald-600" />
              {totalSelesai} proyek selesai
            </span>
            {kreator.lokasi?.nama && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={15} weight="fill" className="text-[var(--color-accent)]" />
                {kreator.lokasi.nama}, {kreator.lokasi.kota}
              </span>
            )}
          </div>
        </div>

        <div className="shrink-0">
          <a
            href={`https://wa.me/${kreator.kontak.replace(/^0/, "62").replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--secondary btn--md no-underline"
          >
            <WhatsappLogo size={18} weight="fill" className="text-emerald-600" />
            <span>Tanya via WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Main 2-Column: Portofolio + Paket Jasa (Left) & Form Pesan Paket (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Pilihan Paket Jasa */}
          <section className="space-y-3">
            <h2 className="heading-4 text-[var(--color-ink)]">Pilihan Paket Jasa</h2>
            {layananList.length === 0 ? (
              <div className="card p-6 text-center text-[var(--color-muted)] body-5">
                Kreator ini belum menayangkan paket jasa aktif.
              </div>
            ) : (
              <div className="space-y-3">
                {layananList.map((paket) => {
                  const active = selectedPaket?.id === paket.id;
                  return (
                    <button
                      key={paket.id}
                      type="button"
                      onClick={() => setSelectedPaket(paket)}
                      className={`w-full text-left card p-5 transition-colors cursor-pointer space-y-2.5 ${
                        active
                          ? "border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/20"
                          : "hover:border-[var(--color-rule-2)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="title-3 text-[var(--color-ink)]">{paket.judul}</h3>
                        <p className="body-4 font-extrabold text-[var(--color-accent)] shrink-0 num">
                          {formatRupiah(paket.harga)}
                        </p>
                      </div>
                      <p className="body-6 text-[var(--color-ink-2)]">{paket.deskripsi}</p>
                      <p className="caption-4 text-[var(--color-ink)] bg-[var(--color-paper-2)] px-3 py-2 rounded-lg">
                        <strong>Yang didapat:</strong> {paket.deliverables}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-[var(--color-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={14} weight="bold" />
                          Estimasi {paket.estimasiHari} hari
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Repeat size={14} weight="bold" />
                          {paket.jumlahRevisi}x revisi
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Portofolio Karya */}
          {portofolioList.length > 0 && (
            <section className="space-y-3">
              <h2 className="heading-4 text-[var(--color-ink)]">Portofolio Karya</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {portofolioList.map((karya) => (
                  <div key={karya.id} className="card overflow-hidden">
                    <div className="h-44 bg-[var(--color-paper-2)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={karya.gambar || "/images/creator-studio-session.jpg"}
                        alt={karya.judul}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-3.5 space-y-1">
                      <p className="body-4 font-bold text-[var(--color-ink)]">{karya.judul}</p>
                      <p className="caption-4 text-[var(--color-ink-2)]">{karya.ringkasan}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Ulasan UMKM */}
          <section className="space-y-3">
            <h2 className="heading-4 text-[var(--color-ink)]">Ulasan UMKM Sebelumnya</h2>
            {ulasan.length === 0 ? (
              <div className="card p-5 body-6 text-[var(--color-muted)]">
                Belum ada ulasan tercatat untuk kreator ini.
              </div>
            ) : (
              <div className="space-y-3">
                {ulasan.map((u) => (
                  <div key={u.id} className="card p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="body-4 font-bold text-[var(--color-ink)]">
                        {u.umkm?.namaUsaha || "UMKM Mitra"}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 num">
                        <Star size={13} weight="fill" /> {u.rating}/5
                      </span>
                    </div>
                    {u.catatan && <p className="body-6 text-[var(--color-ink-2)]">{u.catatan}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sticky Order Box (Right Column) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="card p-5 sm:p-6 space-y-4">
            <h2 className="heading-4 text-[var(--color-ink)]">Pesan Paket Jasa</h2>

            {selectedPaket ? (
              <div className="p-3.5 rounded-xl bg-[var(--color-paper-2)] border border-[var(--color-rule)] space-y-1">
                <p className="text-xs text-[var(--color-muted)]">Paket dipilih:</p>
                <p className="body-4 font-bold text-[var(--color-ink)]">{selectedPaket.judul}</p>
                <p className="title-3 font-extrabold text-[var(--color-accent)] num">
                  {formatRupiah(selectedPaket.harga)}{" "}
                  <span className="text-xs font-normal text-[var(--color-muted)]">
                    &bull; {selectedPaket.estimasiHari} hari kerja
                  </span>
                </p>
              </div>
            ) : (
              <p className="body-6 text-[var(--color-muted)]">
                Pilih salah satu paket jasa di sebelah kiri.
              </p>
            )}

            {userRole === "UMKM" ? (
              <form onSubmit={handleOrderPaket} className="space-y-3">
                <div className="space-y-1.5">
                  <label htmlFor="catatan-pesanan" className="body-5 font-semibold text-[var(--color-ink)]">
                    Catatan singkat kebutuhan usahamu (opsional)
                  </label>
                  <textarea
                    id="catatan-pesanan"
                    rows={3}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Contoh: Saya punya 8 menu kopi botol, ingin foto latar cerah untuk katalog WA & IG."
                    className="input-field w-full"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}
                {successMsg && (
                  <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    {successMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!selectedPaket || submitting}
                  className="btn btn--primary btn--lg w-full justify-center"
                >
                  {submitting ? "Mengirim Pesanan..." : "Pesan Paket Ini Sekarang"}
                </button>
                <p className="caption-4 text-[var(--color-muted)] text-center">
                  0% komisi platform. Setelah dikirim, kamu bisa langsung koordinasi lewat WhatsApp.
                </p>
              </form>
            ) : userRole === "KREATOR" || userRole === "ADMIN" ? (
              <div className="p-4 rounded-xl bg-[var(--color-paper-2)] border border-[var(--color-rule)] space-y-2">
                <p className="body-5 text-[var(--color-ink)] font-semibold">
                  Hanya akun UMKM (Pembeli Jasa) yang dapat memesan paket.
                </p>
                <p className="caption-4 text-[var(--color-ink-2)]">
                  Kamu sedang masuk sebagai <strong>{userRole}</strong>.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="body-6 text-[var(--color-ink-2)]">
                  Masuk atau daftar sebagai <strong>UMKM</strong> terlebih dahulu untuk memesan paket
                  jasa kreator ini.
                </p>
                <div className="flex flex-col gap-2">
                  <Link href="/masuk" className="btn btn--primary btn--md w-full justify-center no-underline">
                    Masuk sebagai UMKM
                  </Link>
                  <Link href="/daftar" className="btn btn--secondary btn--md w-full justify-center no-underline">
                    Daftar Akun UMKM Gratis
                  </Link>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
