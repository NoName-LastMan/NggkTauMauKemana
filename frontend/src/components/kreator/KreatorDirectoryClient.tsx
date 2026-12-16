"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  MagnifyingGlass,
  Scales,
  SlidersHorizontal,
  Sparkle,
  Star,
  Trophy,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { EmptyState } from "@/components/ui/StateViews";
import { Button } from "@/components/ui/Button";
import { DialogModal } from "@/components/ui/DialogModal";
import { ScoreRing } from "@/components/saw/ScoreRing";
import { SawRadarComparison } from "@/components/saw/SawRadarComparison";
import { SawMatrixTable } from "@/components/saw/SawMatrixTable";
import {
  CREATOR_SAW_PRESETS,
  rankCreatorsSmart,
  type SmartCreatorPriority,
} from "@/lib/saw/smart-creator-sort";
import type { UserRole } from "@/lib/auth/token";
import { buildWhatsAppOrderHref, formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";
import type { ApiKategori, ApiKreator, ApiLokasi } from "@/lib/api-client";

const PRIORITY_KEYS: SmartCreatorPriority[] = ["seimbang", "hemat", "cepat", "kualitas"];

export function KreatorDirectoryClient({
  creators,
  categories,
  locations,
  initialQuery = "",
  initialKategori = "",
  initialMaxHarga = "",
  initialSmart = false,
  userRole = null,
  isUmkmVerified = false,
}: {
  creators: ApiKreator[];
  categories: ApiKategori[];
  locations: ApiLokasi[];
  initialQuery?: string;
  initialKategori?: string;
  initialMaxHarga?: string;
  initialSmart?: boolean;
  userRole?: UserRole | null;
  isUmkmVerified?: boolean;
}) {
  const router = useRouter();
  const prefersReduced = Boolean(useReducedMotion());

  const [query, setQuery] = React.useState(initialQuery);
  const [activeKategori, setActiveKategori] = React.useState(initialKategori);
  const [activeLokasi, setActiveLokasi] = React.useState("");
  const [maxHarga, setMaxHarga] = React.useState(initialMaxHarga);
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);
  const [smartMode, setSmartMode] = React.useState(initialSmart);
  const [priority, setPriority] = React.useState<SmartCreatorPriority>("seimbang");
  const [compareOpen, setCompareOpen] = React.useState(false);
  const [compareTab, setCompareTab] = React.useState<"radar" | "matrix">("radar");

  const categoryTabs = React.useMemo(
    () => [{ id: "all", nama: `Semua Jasa (${creators.length})`, slug: "" }, ...categories],
    [categories, creators.length]
  );

  const filtered = React.useMemo(() => {
    const qLower = query.trim().toLowerCase();
    const maxBudget = maxHarga ? Number(maxHarga) : 0;

    return creators.filter((k) => {
      if (onlyAvailable && !k.kapasitasTersedia) return false;
      if (
        activeKategori &&
        k.kategori?.slug !== activeKategori &&
        k.kategoriId !== activeKategori
      ) {
        return false;
      }
      if (activeLokasi && k.lokasiId !== activeLokasi) return false;
      if (maxBudget > 0 && k.hargaMulai > maxBudget) return false;
      if (qLower) {
        const karyaText = (k.portofolio || []).map((p) => `${p.judul} ${p.ringkasan}`).join(" ");
        const paketText = (k.layanan || []).map((l) => `${l.judul} ${l.deliverables}`).join(" ");
        const hay =
          `${k.namaStudio} ${k.bio} ${k.kategori?.nama || ""} ${k.lokasi?.nama || ""} ${k.pengguna?.nama || ""} ${karyaText} ${paketText}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [creators, query, activeKategori, activeLokasi, maxHarga, onlyAvailable]);

  const smartOutput = React.useMemo(
    () => rankCreatorsSmart(filtered, priority),
    [filtered, priority]
  );

  const displayed = React.useMemo(() => {
    if (!smartMode) {
      return filtered.map((kreator) => ({
        kreator,
        rank: null as number | null,
        scorePercent: null as number | null,
        advantageReason: null as string | null,
      }));
    }
    return smartOutput.entries;
  }, [filtered, smartMode, smartOutput]);

  function resetAll() {
    setQuery("");
    setActiveKategori("");
    setActiveLokasi("");
    setMaxHarga("");
    setOnlyAvailable(false);
    setSmartMode(false);
  }

  return (
    <div className="space-y-6">
      {/* Category Pills + Available Slot Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter kategori jasa kreator"
        >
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
                    ? "border-[var(--color-accent)] text-[var(--color-accent-ink)] font-semibold"
                    : "border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : "kreator-cat-pill"}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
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

      {/* Search, District, Budget, & Explainable SAW Control Bar */}
      <div className="surface-elevated p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5 flex flex-col gap-1">
            <label htmlFor="cari-kreator" className="body-5 text-[var(--color-ink)]">
              Cari studio, paket layanan, atau karya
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
                placeholder="Misal: foto kopi, desain kemasan pouch, video Reels..."
                className="input-field pl-10"
              />
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col gap-1">
            <label htmlFor="filter-lokasi-kreator" className="body-5 text-[var(--color-ink)]">
              Wilayah kecamatan
            </label>
            <select
              id="filter-lokasi-kreator"
              value={activeLokasi}
              onChange={(e) => setActiveLokasi(e.target.value)}
              className="input-field"
            >
              <option value="">Semua kecamatan</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex flex-col gap-1">
            <label htmlFor="filter-harga-kreator" className="body-5 text-[var(--color-ink)]">
              Anggaran maks
            </label>
            <select
              id="filter-harga-kreator"
              value={maxHarga}
              onChange={(e) => setMaxHarga(e.target.value)}
              className="input-field"
            >
              <option value="">Semua tarif</option>
              <option value="180000">Maks Rp 180 rb</option>
              <option value="250000">Maks Rp 250 rb</option>
              <option value="350000">Maks Rp 350 rb</option>
              <option value="500000">Maks Rp 500 rb</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button type="button" onClick={resetAll} className="btn btn--secondary w-full">
              Reset
            </button>
          </div>
        </div>

        {/* Smart Sort SAW Bar */}
        <div className="pt-3.5 border-t border-[var(--color-rule)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              aria-pressed={smartMode}
              onClick={() => setSmartMode((v) => !v)}
              className={cn(
                "btn btn--sm min-h-[38px] px-3.5 cursor-pointer",
                smartMode ? "btn--primary" : "btn--secondary"
              )}
            >
              <Sparkle size={15} weight={smartMode ? "fill" : "bold"} aria-hidden="true" />
              <span>{smartMode ? "Mode SAW Aktif" : "Urutkan Paling Cocok (SAW)"}</span>
            </button>

            {smartMode && (
              <div
                role="radiogroup"
                aria-label="Prioritas pembobotan SAW"
                className="scroll-tabs-row flex items-center gap-1 p-1 rounded-xl bg-[var(--color-paper-2)] border border-[var(--color-rule)]"
              >
                {PRIORITY_KEYS.map((key) => {
                  const active = priority === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPriority(key)}
                      className={cn(
                        "relative min-h-[32px] px-3 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors",
                        active
                          ? "text-[var(--color-accent-ink)]"
                          : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : "kreator-saw-priority-pill"}
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-[var(--color-accent)]"
                        />
                      )}
                      <span className="relative z-10">{CREATOR_SAW_PRESETS[key].label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {displayed.length >= 2 && (
              <button
                type="button"
                onClick={() => {
                  if (!smartMode) setSmartMode(true);
                  setCompareOpen(true);
                }}
                className="btn btn--secondary btn--sm min-h-[38px] cursor-pointer"
              >
                <Scales size={15} weight="bold" aria-hidden="true" className="text-[var(--color-accent)]" />
                <span>Bandingkan Top {Math.min(3, displayed.length)} (SAW)</span>
              </button>
            )}

            <Link
              href="/untuk-umkm#simulasi-saw"
              className="inline-flex items-center gap-1.5 caption-4 font-semibold text-[var(--color-accent)] hover:underline no-underline"
            >
              <SlidersHorizontal size={14} weight="bold" aria-hidden="true" />
              <span>Playground SAW</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="body-5 text-[var(--color-ink-2)]" aria-live="polite">
          Menampilkan <strong className="num text-[var(--color-ink)]">{displayed.length}</strong>{" "}
          studio kreator lokal terverifikasi
          {smartMode && (
            <span className="text-[var(--color-accent)] font-semibold">
              {" "}
              · diurutkan dengan prioritas {CREATOR_SAW_PRESETS[priority].label}
            </span>
          )}
        </p>

        {userRole === "UMKM" && isUmkmVerified && (
          <Link
            href="/umkm/kreator/permintaan-baru"
            className="inline-flex items-center gap-1.5 body-5 font-bold text-[var(--color-accent)] no-underline hover:underline"
          >
            <span>Punya kebutuhan khusus? Tulis Brief Terbuka</span>
            <ArrowRight size={15} weight="bold" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* Creators Grid */}
      {displayed.length === 0 ? (
        <EmptyState
          title="Belum ada kreator yang sesuai filter Anda"
          description="Coba longgarkan batas anggaran, pilih semua kategori jasa, atau tampilkan kreator yang slotnya sedang penuh."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button variant="secondary" onClick={resetAll}>
                Tampilkan Semua Kreator
              </Button>
              {userRole === "UMKM" && isUmkmVerified && (
                <Button variant="primary" href="/umkm/kreator/permintaan-baru">
                  Buat Brief Kebutuhan
                </Button>
              )}
              {userRole === null && (
                <Button variant="primary" href="/daftar?peran=UMKM">
                  Daftar UMKM untuk Buat Brief
                </Button>
              )}
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout" initial={false}>
            {displayed.map(({ kreator: k, rank, scorePercent, advantageReason }) => {
              const cover =
                k.portofolio?.[0]?.gambar || "/images/creator-studio-session.jpg";
              const coverCaption =
                k.portofolio?.[0]?.judul || `Karya ${k.namaStudio}`;
              const isLocalUpload = cover.startsWith("/uploads/");
              const waHref = buildWhatsAppOrderHref(
                k.kontak,
                `Halo ${k.namaStudio}, saya melihat profil dan karya Anda di Pasar Lokal Pintar dan ingin berkonsultasi untuk kebutuhan ${k.kategori?.nama || "kreatif"} UMKM saya.`
              );

              return (
                <motion.article
                  layout={prefersReduced ? false : "position"}
                  key={k.id}
                  initial={prefersReduced ? false : { opacity: 0.9, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={
                    prefersReduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 380, damping: 34 }
                  }
                  className={cn(
                    "group surface-interactive cv-auto overflow-hidden flex flex-col",
                    rank === 1 && "border-[var(--color-accent)] shadow-[var(--shadow-elevated)]"
                  )}
                >
                  <Link
                    href={`/kreator-lokal/${k.id}`}
                    className="card-media-frame aspect-[4/3] relative block no-underline"
                  >
                    <Image
                      src={cover}
                      alt={`${coverCaption} oleh ${k.namaStudio}`}
                      fill
                      unoptimized={isLocalUpload}
                      sizes="(min-width: 1024px) 32vw, (min-width: 768px) 48vw, 100vw"
                      className="object-cover card-media-img"
                    />
                    <span
                      className={cn(
                        "absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] border caption-4 font-semibold",
                        k.kapasitasTersedia
                          ? "border-[var(--color-success)] bg-[var(--color-success-subtle)] text-[var(--color-success)]"
                          : "border-[var(--color-rule)] bg-[var(--color-paper-elevated)] text-[var(--color-ink-2)]"
                      )}
                    >
                      <CalendarCheck
                        size={13}
                        weight={k.kapasitasTersedia ? "fill" : "regular"}
                        aria-hidden="true"
                      />
                      <span>{k.kapasitasTersedia ? "Slot Tersedia" : "Slot Penuh"}</span>
                    </span>

                    {rank !== null && (
                      <span
                        className={cn(
                          "absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-pill)] font-mono text-xs font-extrabold num",
                          rank === 1
                            ? "fx-citron-badge"
                            : "bg-[var(--color-paper-elevated)] text-[var(--color-ink)] border border-[var(--color-rule-2)]"
                        )}
                      >
                        {rank === 1 && <Trophy size={13} weight="fill" aria-hidden="true" />}
                        <span>#{rank}</span>
                      </span>
                    )}
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 caption-4">
                            <span className="font-semibold text-[var(--color-craft)] truncate">
                              {k.kategori?.nama || "Jasa Kreatif"}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono num font-semibold text-[var(--color-ink)] shrink-0">
                              <Star
                                size={13}
                                weight="fill"
                                aria-hidden="true"
                                className="text-[var(--color-amber)]"
                              />
                              <span>{k.ratingHistori.toFixed(1)}</span>
                            </span>
                          </div>
                          <h2 className="title-1 text-[var(--color-ink)]">
                            <Link
                              href={`/kreator-lokal/${k.id}`}
                              className="no-underline hover:text-[var(--color-accent)] transition-colors"
                            >
                              {k.namaStudio}
                            </Link>
                          </h2>
                        </div>

                        {scorePercent !== null && (
                          <ScoreRing percent={scorePercent} highlight={rank === 1} size={46} />
                        )}
                      </div>

                      {advantageReason && (
                        <p className="px-2.5 py-1 rounded-lg bg-[var(--color-accent-subtle)] text-[var(--color-accent)] caption-4 font-semibold">
                          {advantageReason}
                        </p>
                      )}

                      <p className="body-6 text-[var(--color-ink-2)] line-clamp-2">{k.bio}</p>

                      {k.layanan && k.layanan.length > 0 ? (
                        <div className="pt-2 border-t border-[var(--color-rule)] space-y-0.5">
                          <p className="caption-4 text-[var(--color-accent)] font-semibold truncate">
                            {k.layanan.length} Paket Layanan · {k.layanan[0].judul}
                          </p>
                          <p className="caption-4 text-[var(--color-muted)] truncate">
                            {k.layanan[0].deliverables}
                          </p>
                        </div>
                      ) : (
                        k.portofolio &&
                        k.portofolio.length > 0 && (
                          <p className="pt-2 border-t border-[var(--color-rule)] caption-4 text-[var(--color-ink-2)] truncate">
                            <strong className="text-[var(--color-ink)]">Karya:</strong>{" "}
                            {k.portofolio[0].judul}
                          </p>
                        )
                      )}
                    </div>

                    <div className="pt-3.5 border-t border-[var(--color-rule)] space-y-3">
                      <div className="flex items-center justify-between gap-2 caption-4 text-[var(--color-ink-2)]">
                        <span className="body-4 font-mono num text-[var(--color-ink)]">
                          Mulai {formatRupiah(k.hargaMulai)}
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0 font-mono num">
                          <Clock size={14} weight="regular" aria-hidden="true" />
                          <span>
                            {k.estimasiHari} hr · {k.lokasi?.nama || "Semarang"}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/kreator-lokal/${k.id}`}
                          className="btn btn--primary btn--sm flex-1 no-underline"
                        >
                          <span>Lihat Studio &amp; Paket</span>
                          <ArrowRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
                        </Link>
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Hubungi ${k.namaStudio} lewat WhatsApp`}
                          title="Tanya langsung via WhatsApp"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-elevated)] text-[var(--color-success)] hover:border-[var(--color-success)] transition-colors"
                        >
                          <WhatsappLogo size={18} weight="fill" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Top-3 Explainable SAW Comparison Modal (Size XL) */}
      <DialogModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        size="xl"
        title={`Perbandingan Objektif Top ${Math.min(
          3,
          smartOutput.topThreeEvaluation.ranked.length
        )} Kreator (SAW)`}
        description={`Prioritas aktif: ${CREATOR_SAW_PRESETS[priority].label}. Bandingkan diagram radar dan matriks normalisasi sebelum membuka halaman studio.`}
      >
        <div className="space-y-5 max-h-[72dvh] overflow-y-auto pr-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Mode tampilan perbandingan SAW"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--color-paper-2)] border border-[var(--color-rule)]"
            >
              {(
                [
                  { id: "radar", label: "Duel Radar Visual" },
                  { id: "matrix", label: "Matriks Normalisasi (X, R, V)" },
                ] as const
              ).map((tab) => {
                const active = compareTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCompareTab(tab.id)}
                    className={cn(
                      "relative min-h-[34px] px-3.5 rounded-lg text-xs font-bold cursor-pointer transition-colors",
                      active
                        ? "text-[var(--color-accent-ink)]"
                        : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : "kreator-saw-modal-tab"}
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[var(--color-accent)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {PRIORITY_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPriority(key)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors",
                    priority === key
                      ? "border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-accent)]"
                      : "border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]"
                  )}
                >
                  {CREATOR_SAW_PRESETS[key].label}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {compareTab === "radar" ? (
              <motion.div
                key="radar"
                initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
                transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <SawRadarComparison
                  ranked={smartOutput.topThreeEvaluation.ranked}
                  criteria={smartOutput.criteria}
                  actionLabel="Buka Studio"
                  onSelectCandidate={(cand) => {
                    setCompareOpen(false);
                    router.push(`/kreator-lokal/${cand.alternative.id}`);
                  }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="matrix"
                initial={prefersReduced ? false : { opacity: 0.92, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0.92, y: -4 }}
                transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                <SawMatrixTable evaluation={smartOutput.topThreeEvaluation} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogModal>
    </div>
  );
}
