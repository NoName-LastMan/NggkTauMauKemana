"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, MapPin, Minus, Plus, Storefront, WhatsappLogo } from "@phosphor-icons/react";
import { buildWhatsAppOrderHref, formatRupiah } from "@/lib/validators";
import {
  addWaBagItem,
  getServerWaBagSnapshot,
  getWaBagSnapshot,
  subscribeWaBag,
} from "@/lib/wa-bag-store";
import { cn } from "@/lib/cn";
import type { ApiUmkm } from "@/lib/api-client";

type WeeklyGroup = "semua" | "kuliner" | "minuman" | "kriya";

interface FeaturedProductPick {
  id: string;
  nama: string;
  harga: number;
  foto: string;
  umkmNama: string;
  umkmSlug: string;
  lokasiNama: string;
  kategoriNama: string;
  kategoriSlug: string;
  kontak: string;
  group: WeeklyGroup;
}

const PRIORITY_SLUGS = [
  "kopi-roti-senja",
  "lumpia-bu-tini",
  "teh-melati-nira",
  "jamu-rempah-sekar",
  "kue-pasar-mbak-yuni",
  "bandeng-presto-slamet",
  "keramik-tanah-ungaran",
  "kulit-jahit-pandean",
];

function classifyGroup(slug: string): WeeklyGroup {
  if (slug === "minuman-kopi") return "minuman";
  if (slug === "kuliner") return "kuliner";
  if (slug === "kriya-kerajinan" || slug === "fashion-wastra") return "kriya";
  return "kuliner";
}

function collectWeeklyProducts(umkms: ApiUmkm[]): FeaturedProductPick[] {
  const picks: FeaturedProductPick[] = [];
  const usedStoreIds = new Set<string>();

  const ordered = [
    ...PRIORITY_SLUGS.map((slug) => umkms.find((u) => u.slug === slug)).filter(
      (u): u is ApiUmkm => Boolean(u)
    ),
    ...umkms,
  ];

  for (const u of ordered) {
    if (usedStoreIds.has(u.id)) continue;
    const prod = (u.produk || []).find((p) => p.tersedia && p.harga > 0);
    if (!prod) continue;
    usedStoreIds.add(u.id);
    const katSlug = u.kategori?.slug || "";
    picks.push({
      id: prod.id,
      nama: prod.nama,
      harga: prod.harga,
      foto: prod.foto || u.fotoSampul,
      umkmNama: u.namaUsaha,
      umkmSlug: u.slug,
      lokasiNama: u.lokasi?.nama || "Kota Semarang",
      kategoriNama: u.kategori?.nama || "UMKM Lokal",
      kategoriSlug: katSlug,
      kontak: u.kontak,
      group: classifyGroup(katSlug),
    });
  }

  return picks;
}

const GROUP_TABS: Array<{ id: WeeklyGroup; label: string }> = [
  { id: "semua", label: "Semua Pilihan" },
  { id: "kuliner", label: "Kuliner & Camilan" },
  { id: "minuman", label: "Kopi & Minuman" },
  { id: "kriya", label: "Kriya & Wastra" },
];

export function WeeklyFeaturedProducts({ items }: { items: ApiUmkm[] }) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeGroup, setActiveGroup] = React.useState<WeeklyGroup>("semua");
  const bagEntries = React.useSyncExternalStore(
    subscribeWaBag,
    getWaBagSnapshot,
    getServerWaBagSnapshot
  );

  const allPicks = React.useMemo(() => collectWeeklyProducts(items), [items]);
  const visiblePicks = React.useMemo(() => {
    const matching =
      activeGroup === "semua" ? allPicks : allPicks.filter((p) => p.group === activeGroup);
    return matching.slice(0, 8);
  }, [allPicks, activeGroup]);

  if (allPicks.length === 0) return null;

  return (
    <section
      aria-labelledby="weekly-products-heading"
      className="catalog-sky-scope py-12 lg:py-16 bg-[var(--color-paper-elevated)] border-y border-[var(--color-rule)]"
    >
      <div className="container-page space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-[58ch]">
            <div className="catalog-strata-bar max-w-[140px]" aria-hidden="true" />
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] catalog-badge-crisp caption-4 font-semibold">
                Produk Unggulan
              </span>
              <span className="caption-4 text-[var(--sky-3)] font-semibold">
                Langsung dipesan tanpa potongan aplikasi
              </span>
            </div>
            <h2 id="weekly-products-heading" className="heading-2 text-[var(--sky-1)]">
              Produk populer warga Semarang hari ini
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter kategori produk mingguan"
            >
              {GROUP_TABS.map((tab) => {
                const active = activeGroup === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveGroup(tab.id)}
                    className={cn(
                      "relative min-h-[36px] px-3 rounded-[8px] border caption-4 cursor-pointer transition-colors",
                      active
                        ? "border-[var(--sky-1)] text-[var(--sky-elevated)] font-semibold"
                        : "border-[var(--sky-rule-2)] bg-[var(--sky-7)] text-[var(--sky-2)] hover:bg-[var(--sky-6)]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : "weekly-prod-tab"}
                        transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 rounded-[7px] bg-[var(--sky-3)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href="/etalase"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[8px] catalog-btn-ghost caption-4 font-semibold no-underline shrink-0"
            >
              <span>Lihat semua katalog</span>
              <ArrowRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visiblePicks.map((item, idx) => {
            const waHref = buildWhatsAppOrderHref(
              item.kontak,
              `Halo ${item.umkmNama}, saya melihat ${item.nama} (${formatRupiah(item.harga)}) di Pasar Lokal Pintar. Apakah tersedia hari ini?`
            );
            const bagQty =
              bagEntries.find(
                (b) => b.storeSlug === item.umkmSlug && b.productId === item.id
              )?.qty || 0;

            return (
              <motion.article
                layout={prefersReduced ? false : "position"}
                key={item.id}
                transition={
                  prefersReduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 34 }
                }
                className="group catalog-card overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="card-media-frame aspect-[4/3] relative border-b border-[var(--sky-rule)]">
                    <Link href={`/etalase/${item.umkmSlug}`} className="relative block w-full h-full">
                      <Image
                        src={item.foto}
                        alt={`${item.nama} dari ${item.umkmNama}`}
                        fill
                        loading={idx < 4 ? "eager" : undefined}
                        sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                        className="object-cover card-media-img"
                      />
                    </Link>
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-[6px] bg-[var(--sky-elevated)] text-[var(--sky-1)] border border-[var(--sky-2)] font-mono text-[10px] font-bold num">
                      0{idx + 1}
                    </span>
                    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center px-2.5 py-1 rounded-[7px] bg-[var(--sky-1)] text-[var(--sky-7)] border border-[var(--sky-4)] caption-4 font-mono num font-semibold">
                      {formatRupiah(item.harga)}
                    </span>
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 caption-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] catalog-badge-mist font-semibold truncate">
                        {item.kategoriNama}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--sky-3)] shrink-0">
                        <MapPin size={12} weight="fill" aria-hidden="true" />
                        <span>{item.lokasiNama}</span>
                      </span>
                    </div>

                    <h3 className="title-3 text-[var(--sky-1)] line-clamp-1 pt-0.5">
                      <Link href={`/etalase/${item.umkmSlug}`} className="no-underline">
                        <span className="link-draw">{item.nama}</span>
                      </Link>
                    </h3>

                    <p className="caption-2 truncate text-[var(--sky-2)] inline-flex items-center gap-1.5">
                      <Storefront size={13} weight="regular" className="text-[var(--sky-3)] shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.umkmNama}</span>
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-3 border-t border-[var(--sky-rule)] flex items-center gap-2">
                  {bagQty === 0 ? (
                    <button
                      type="button"
                      onClick={() =>
                        addWaBagItem(
                          {
                            storeSlug: item.umkmSlug,
                            storeName: item.umkmNama,
                            storeContact: item.kontak,
                            productId: item.id,
                            productName: item.nama,
                            harga: item.harga,
                            foto: item.foto,
                          },
                          1
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-[8px] catalog-btn-sky caption-4 font-bold flex-1 cursor-pointer"
                      aria-label={`Catat ${item.nama} ke Laci WhatsApp`}
                    >
                      <Plus size={14} weight="bold" aria-hidden="true" />
                      <span>Catat WA</span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center justify-between gap-1 min-h-[38px] px-1.5 rounded-[8px] border-[1.5px] border-[var(--sky-1)] bg-[var(--sky-6)] flex-1">
                      <button
                        type="button"
                        aria-label={`Kurangi ${item.nama}`}
                        onClick={() =>
                          addWaBagItem(
                            {
                              storeSlug: item.umkmSlug,
                              storeName: item.umkmNama,
                              storeContact: item.kontak,
                              productId: item.id,
                              productName: item.nama,
                              harga: item.harga,
                              foto: item.foto,
                            },
                            -1
                          )
                        }
                        className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--sky-elevated)] text-[var(--sky-1)] cursor-pointer"
                      >
                        <Minus size={12} weight="bold" aria-hidden="true" />
                      </button>
                      <span className="font-mono text-xs font-extrabold num text-[var(--sky-1)]">
                        {bagQty} dicatat
                      </span>
                      <button
                        type="button"
                        aria-label={`Tambah ${item.nama}`}
                        onClick={() =>
                          addWaBagItem(
                            {
                              storeSlug: item.umkmSlug,
                              storeName: item.umkmNama,
                              storeContact: item.kontak,
                              productId: item.id,
                              productName: item.nama,
                              harga: item.harga,
                              foto: item.foto,
                            },
                            1
                          )
                        }
                        className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] bg-[var(--sky-1)] text-[var(--sky-7)] cursor-pointer"
                      >
                        <Plus size={12} weight="bold" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-[38px] w-[38px] rounded-[8px] catalog-btn-ghost shrink-0"
                    aria-label={`Chat WhatsApp langsung untuk ${item.nama}`}
                    title="Chat WhatsApp langsung"
                  >
                    <WhatsappLogo size={16} weight="fill" aria-hidden="true" />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
