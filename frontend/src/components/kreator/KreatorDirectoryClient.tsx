"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  CalendarCheck,
  Clock,
  MagnifyingGlass,
  MapPin,
  SlidersHorizontal,
  Star,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { EmptyState } from "@/components/ui/StateViews";
import { Button } from "@/components/ui/Button";
import { buildWhatsAppOrderHref, formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import type { ApiKategori, ApiKreator, ApiLokasi } from "@/lib/api-client";

export function KreatorDirectoryClient({
  creators,
  categories,
  locations,
}: {
  creators: ApiKreator[];
  categories: ApiKategori[];
  locations: ApiLokasi[];
}) {
  const prefersReduced = useReducedMotion();
  const [query, setQuery] = React.useState("");
  const [activeKategori, setActiveKategori] = React.useState("");
  const [activeLokasi, setActiveLokasi] = React.useState("");
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);

  const categoryTabs = React.useMemo(
    () => [{ id: "all", nama: `Semua Jasa (${creators.length})`, slug: "" }, ...categories],
    [categories, creators.length]
  );

  const filtered = React.useMemo(() => {
    const qLower = query.trim().toLowerCase();
    return creators.filter((k) => {
      if (onlyAvailable && !k.kapasitasTersedia) return false;
      if (activeKategori && k.kategori?.slug !== activeKategori && k.kategoriId !== activeKategori) {
        return false;
      }
      if (activeLokasi && k.lokasiId !== activeLokasi) return false;
      if (qLower) {
        const karyaText = (k.portofolio || []).map((p) => `${p.judul} ${p.ringkasan}`).join(" ");
        const hay =
          `${k.namaStudio} ${k.bio} ${k.kategori?.nama || ""} ${k.lokasi?.nama || ""} ${k.pengguna?.nama || ""} ${karyaText}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [creators, query, activeKategori, activeLokasi, onlyAvailable]);

  function resetAll() {
    setQuery("");
    setActiveKategori("");
    setActiveLokasi("");
    setOnlyAvailable(false);
  }

  return (
    <div className="space-y-7">
      {/* Category Pills + Available Slot Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori jasa kreator">
          {categoryTabs.map((cat) => {
            const val = cat.slug || "";
            const active = activeKategori === val;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveKategori(val)}
                className={cn(
                  "relative min-h-[38px] px-4 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
                  active
                    ? "border-[var(--color-accent)] text-[var(--color-accent-ink)]"
                    : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="kreator-cat-pill"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                    }
                    className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--color-accent)]"
                  />
                )}
                <span className="relative z-10">{cat.nama}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-pressed={onlyAvailable}
          onClick={() => setOnlyAvailable((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-[var(--radius-pill)] border body-5 cursor-pointer transition-colors",
            onlyAvailable
              ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)] font-semibold"
              : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)]"
          )}
        >
          <CalendarCheck size={16} weight={onlyAvailable ? "fill" : "regular"} aria-hidden="true" />
          <span>Slot Tersedia Minggu Ini</span>
        </button>
      </div>

      {/* Search & District Bar */}
      <div className="surface-elevated p-4 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6 flex flex-col gap-1">
            <label htmlFor="cari-kreator" className="body-5 text-[var(--color-ink)]">
              Cari studio, keahlian, atau portofolio
            </label>
            <div className="relative">
              <MagnifyingGlass
                size={18}
                weight="regular"
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] pointer-events-none"
              />
              <input
                id="cari-kreator"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Misal: foto kopi, desain kemasan pouch, video pendek..."
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col gap-1">
            <label htmlFor="filter-lokasi-kreator" className="body-5 text-[var(--color-ink)]">
              Wilayah kecamatan
            </label>
            <select
              id="filter-lokasi-kreator"
              value={activeLokasi}
              onChange={(e) => setActiveLokasi(e.target.value)}
              className="input-field"
            >
              <option value="">Semua kecamatan Semarang</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button type="button" onClick={resetAll} className="btn btn--secondary w-full">
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="body-5 text-[var(--color-ink-2)]" aria-live="polite">
          Menampilkan <strong className="num text-[var(--color-ink)]">{filtered.length}</strong>{" "}
          studio dan kreator lokal terverifikasi
        </p>
        <Link
          href="/#simulasi-saw"
          className="inline-flex items-center gap-1.5 body-5 text-[var(--color-accent)] hover:underline"
        >
          <SlidersHorizontal size={16} weight="regular" aria-hidden="true" />
          <span>Bandingkan kreator lewat simulasi adil</span>
        </Link>
      </div>

      {/* Creators Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Belum ada kreator yang sesuai filter Anda"
          description="Coba pilih semua kategori jasa atau tampilkan juga kreator yang slotnya sedang penuh."
          action={
            <Button variant="secondary" onClick={resetAll}>
              Tampilkan Semua Kreator
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((k) => {
            const cover =
              k.portofolio?.[0]?.gambar || "/images/creator-studio-session.jpg";
            const coverCaption =
              k.portofolio?.[0]?.judul || `Karya ${k.namaStudio}`;
            const waHref = buildWhatsAppOrderHref(
              k.kontak,
              `Halo ${k.namaStudio}, saya menemukan portofolio Anda di Pasar Lokal Pintar dan ingin berkonsultasi untuk kebutuhan ${k.kategori?.nama || "kreatif"} UMKM saya.`
            );

            return (
              <motion.article
                layout={!prefersReduced}
                key={k.id}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }
                }
                className="surface-interactive overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-[var(--color-paper-2)] overflow-hidden">
                  <Image
                    src={cover}
                    alt={`${coverCaption} oleh ${k.namaStudio}`}
                    fill
                    sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
                    className="object-cover"
                  />
                  <span
                    className={cn(
                      "absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] border caption-4 font-semibold shadow-[var(--shadow-card)]",
                      k.kapasitasTersedia
                        ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                        : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)]"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-2 w-2 rounded-full",
                        k.kapasitasTersedia ? "bg-[var(--color-success)]" : "bg-[var(--color-muted)]"
                      )}
                    />
                    <span>
                      {k.kapasitasTersedia ? "Slot Tersedia Minggu Ini" : "Slot Sedang Penuh"}
                    </span>
                  </span>

                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] font-mono text-xs font-semibold text-[var(--color-ink)] num shadow-[var(--shadow-card)]">
                    Mulai {formatRupiah(k.hargaMulai)}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="caption-4 px-2.5 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)] truncate">
                        {k.kategori?.nama || "Jasa Kreatif"}
                      </span>
                      <span className="inline-flex items-center gap-1 caption-4 font-mono num font-semibold text-[var(--color-ink)] shrink-0">
                        <Star size={14} weight="fill" aria-hidden="true" className="text-[var(--color-amber)]" />
                        <span>{k.ratingHistori.toFixed(1)}</span>
                      </span>
                    </div>

                    <h2 className="title-1 text-[var(--color-ink)]">{k.namaStudio}</h2>
                    <p className="body-6 text-[var(--color-ink-2)] line-clamp-2">{k.bio}</p>

                    {k.portofolio && k.portofolio.length > 0 && (
                      <div className="rounded-[8px] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3 py-2 space-y-0.5">
                        <p className="caption-4 text-[var(--color-ink)] font-semibold truncate">
                          Karya unggulan: {k.portofolio[0].judul}
                        </p>
                        <p className="caption-4 line-clamp-1">{k.portofolio[0].ringkasan}</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-3.5 border-t border-[var(--color-rule)] space-y-3">
                    <div className="flex items-center justify-between gap-2 caption-4 text-[var(--color-ink-2)]">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <MapPin size={14} weight="regular" aria-hidden="true" className="text-[var(--color-accent)] shrink-0" />
                        <span className="truncate">{k.lokasi?.nama || "Semarang"}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0 font-mono num">
                        <Clock size={14} weight="regular" aria-hidden="true" />
                        <span>Estimasi {k.estimasiHari} hari</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href="/umkm/kreator/permintaan-baru"
                        className="btn btn--primary btn--sm flex-1"
                      >
                        <span>Ajukan Brief</span>
                        <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/#simulasi-saw"
                        className="btn btn--secondary btn--sm"
                        title="Bandingkan lewat simulasi pilih mitra"
                      >
                        <span>Simulasi</span>
                      </Link>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Hubungi ${k.namaStudio} lewat WhatsApp`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-success)] hover:border-[var(--color-success)] transition-colors"
                      >
                        <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}

