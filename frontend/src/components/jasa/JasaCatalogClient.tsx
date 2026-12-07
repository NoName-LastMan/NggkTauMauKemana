"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MagnifyingGlass,
  MapPin,
  Sparkle,
  Star,
} from "@phosphor-icons/react";
import type { ApiKategori, ApiLayananKreator, ApiLokasi } from "@/lib/api-client";
import { rankJasaSmart, type SmartPriority } from "@/lib/saw/smart-sort";
import { cn } from "@/lib/cn";

interface JasaCatalogClientProps {
  initialItems: ApiLayananKreator[];
  kategoris: ApiKategori[];
  lokasis: ApiLokasi[];
  initialQuery?: string;
  initialKategori?: string;
}

const PRIORITY_OPTIONS: Array<{ value: SmartPriority; label: string }> = [
  { value: "seimbang", label: "Paling Cocok (Seimbang)" },
  { value: "hemat", label: "Paling Hemat" },
  { value: "cepat", label: "Paling Cepat Selesai" },
  { value: "kualitas", label: "Rating Tertinggi" },
];

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function JasaCatalogClient({
  initialItems,
  kategoris,
  lokasis,
  initialQuery = "",
  initialKategori = "",
}: JasaCatalogClientProps) {
  const [query, setQuery] = React.useState(initialQuery);
  const [selectedKategori, setSelectedKategori] = React.useState(initialKategori);
  const [selectedLokasi, setSelectedLokasi] = React.useState("");
  const [maxHarga, setMaxHarga] = React.useState<string>("");
  const [smartMode, setSmartMode] = React.useState(false);
  const [priority, setPriority] = React.useState<SmartPriority>("seimbang");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const maxPrice = maxHarga ? Number(maxHarga) : 0;

    return initialItems.filter((item) => {
      const k = item.kreator;
      if (selectedKategori) {
        const matchSlug = k?.kategori?.slug === selectedKategori;
        const matchId = k?.kategoriId === selectedKategori;
        if (!matchSlug && !matchId) return false;
      }
      if (selectedLokasi && k?.lokasiId !== selectedLokasi) {
        return false;
      }
      if (maxPrice > 0 && item.harga > maxPrice) {
        return false;
      }
      if (q) {
        const hay = `${item.judul} ${item.deskripsi} ${item.deliverables} ${k?.namaStudio || ""} ${k?.kategori?.nama || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialItems, query, selectedKategori, selectedLokasi, maxHarga]);

  const displayed = React.useMemo(() => {
    if (!smartMode) {
      return filtered.map((item) => ({ item, rank: null as number | null, scorePercent: null as number | null }));
    }
    const ranked = rankJasaSmart(
      filtered.map((g) => ({
        id: g.id,
        label: g.judul,
        harga: g.harga,
        estimasiHari: g.estimasiHari,
        rating: g.kreator?.ratingHistori ?? 4.5,
        raw: g,
      })),
      priority
    );
    return ranked.map((r) => ({
      item: r.item.raw,
      rank: r.rank,
      scorePercent: r.scorePercent,
    }));
  }, [filtered, smartMode, priority]);

  return (
    <div className="space-y-6">
      {/* Filter & Smart Sort Bar */}
      <div className="card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative flex items-center">
            <MagnifyingGlass
              size={17}
              weight="bold"
              className="absolute left-3.5 text-[var(--color-muted)] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari jasa foto produk, logo, stiker kemasan, Reels..."
              className="input-field w-full pl-10"
              aria-label="Cari paket jasa"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedKategori}
              onChange={(e) => setSelectedKategori(e.target.value)}
              className="input-field w-full"
              aria-label="Filter kategori jasa"
            >
              <option value="">Semua Kategori Jasa</option>
              {kategoris.map((kat) => (
                <option key={kat.id} value={kat.slug}>
                  {kat.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedLokasi}
              onChange={(e) => setSelectedLokasi(e.target.value)}
              className="input-field w-full"
              aria-label="Filter wilayah kreator"
            >
              <option value="">Semua Wilayah</option>
              {lokasis.map((lok) => (
                <option key={lok.id} value={lok.id}>
                  {lok.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={maxHarga}
              onChange={(e) => setMaxHarga(e.target.value)}
              className="input-field w-full"
              aria-label="Filter anggaran maksimal"
            >
              <option value="">Semua Harga</option>
              <option value="200000">Maks Rp 200 rb</option>
              <option value="300000">Maks Rp 300 rb</option>
              <option value="500000">Maks Rp 500 rb</option>
            </select>
          </div>
        </div>

        {/* Tombol Pintar: Urutkan Paling Cocok */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--color-rule)]">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSmartMode((v) => !v)}
              className={cn(
                "btn btn--sm cursor-pointer transition-colors",
                smartMode
                  ? "btn--primary"
                  : "bg-[var(--color-paper-2)] text-[var(--color-ink)] border border-[var(--color-rule-2)] hover:border-[var(--color-accent)]"
              )}
            >
              <Sparkle size={15} weight={smartMode ? "fill" : "duotone"} aria-hidden="true" />
              <span>{smartMode ? "Urutan Paling Cocok Aktif" : "Urutkan Paling Cocok"}</span>
            </button>

            {smartMode && (
              <div className="flex flex-wrap items-center gap-1.5">
                {PRIORITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPriority(opt.value)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors",
                      priority === opt.value
                        ? "bg-[var(--color-accent-subtle)] text-[var(--color-accent)] border-[var(--color-accent)]"
                        : "bg-transparent text-[var(--color-ink-2)] border-[var(--color-rule)] hover:border-[var(--color-rule-2)]"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="caption-4 text-[var(--color-muted)] num">
            Menampilkan <strong>{displayed.length}</strong> paket jasa terverifikasi
          </p>
        </div>
      </div>

      {/* Grid Paket Jasa */}
      {displayed.length === 0 ? (
        <div className="card p-10 text-center space-y-3">
          <p className="title-3 text-[var(--color-ink)]">Belum ada paket jasa yang cocok</p>
          <p className="body-5 text-[var(--color-ink-2)] max-w-md mx-auto">
            Coba longgarkan filter harga atau kategori, atau buat Brief kebutuhan khusus agar
            kreator lokal bisa mengirim penawaran ke usahamu.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedKategori("");
                setSelectedLokasi("");
                setMaxHarga("");
              }}
              className="btn btn--secondary btn--sm"
            >
              Reset Filter
            </button>
            <Link href="/umkm/brief/baru" className="btn btn--primary btn--sm no-underline">
              Buat Brief Kebutuhan
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayed.map(({ item, rank, scorePercent }) => {
            const kreator = item.kreator;
            const thumb =
              kreator?.portofolio?.[0]?.gambar || "/images/creator-studio-session.jpg";
            return (
              <article
                key={item.id}
                className="card overflow-hidden flex flex-col justify-between group hover:border-[var(--color-accent)] transition-colors"
              >
                <div>
                  <div className="relative h-44 w-full bg-[var(--color-paper-2)] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb}
                      alt={item.judul}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    {rank !== null && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--att-midnight)] text-white text-xs font-bold shadow-sm">
                        <Sparkle size={12} weight="fill" className="text-[var(--att-rose)]" />
                        <span>
                          #{rank} Cocok ({scorePercent}%)
                        </span>
                      </span>
                    )}
                    {kreator?.kategori?.nama && (
                      <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[var(--color-paper-elevated)]/95 text-[var(--color-ink)] text-[11px] font-semibold border border-[var(--color-rule)]">
                        {kreator.kategori.nama}
                      </span>
                    )}
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
                      <span className="font-semibold text-[var(--color-ink-2)] truncate">
                        {kreator?.namaStudio || "Kreator Lokal"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[var(--color-ink)] shrink-0 num">
                        <Star size={13} weight="fill" className="text-amber-500" />
                        {(kreator?.ratingHistori ?? 4.5).toFixed(1)}
                      </span>
                    </div>

                    <h2 className="title-3 text-[var(--color-ink)] leading-snug line-clamp-2">
                      {item.judul}
                    </h2>
                    <p className="body-6 text-[var(--color-ink-2)] line-clamp-2">
                      {item.deskripsi}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[var(--color-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} weight="bold" />
                        {item.estimasiHari} hari kerja
                      </span>
                      {kreator?.lokasi?.nama && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} weight="fill" />
                          {kreator.lokasi.nama}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3.5 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)]/50 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[var(--color-muted)]">Harga Paket</p>
                    <p className="body-4 font-extrabold text-[var(--color-ink)] num">
                      {formatRupiah(item.harga)}
                    </p>
                  </div>
                  <Link
                    href={`/jasa/${item.kreatorId}?paket=${encodeURIComponent(item.id)}`}
                    className="btn btn--primary btn--sm no-underline"
                  >
                    <span>Lihat &amp; Pesan</span>
                    <ArrowRight size={14} weight="bold" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
