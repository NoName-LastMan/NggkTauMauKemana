"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Command,
  MagnifyingGlass,
  MapPin,
  Storefront,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { ScrollProgressLine } from "@/components/ui/MotionPrimitives";
import { Button } from "@/components/ui/Button";
import { BrandMark } from "@/components/ui/BrandMark";
import { openCommandPalette } from "@/components/ui/CommandPalette";

interface PublicNavbarProps {
  currentUser?: {
    nama: string;
    peran: "UMKM" | "KREATOR" | "ADMIN";
  } | null;
}

const DISTRICTS = [
  { value: "", label: "Semua Semarang" },
  { value: "Tembalang", label: "Kec. Tembalang" },
  { value: "Semarang Tengah", label: "Semarang Tengah" },
  { value: "Banyumanik", label: "Kec. Banyumanik" },
  { value: "Pedurungan", label: "Kec. Pedurungan" },
  { value: "Gunungpati", label: "Kec. Gunungpati" },
  { value: "Ngaliyan", label: "Kec. Ngaliyan" },
];

const NAV_LINKS = [
  { href: "/etalase", label: "Katalog" },
  { href: "/untuk-umkm", label: "Untuk UMKM" },
  { href: "/dampak", label: "Dampak" },
];

export function PublicNavbar({ currentUser }: PublicNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const reduced = Boolean(useReducedMotion());
  const [menuPath, setMenuPath] = React.useState<string | null>(null);
  const [searchQ, setSearchQ] = React.useState("");
  const [district, setDistrict] = React.useState("");
  const mobileOpen = menuPath === pathname;

  const workspaceHref =
    currentUser?.peran === "ADMIN"
      ? "/admin"
      : currentUser?.peran === "KREATOR"
      ? "/kreator"
      : "/umkm";

  const workspaceLabel =
    currentUser?.peran === "ADMIN"
      ? "Panel Kurasi"
      : currentUser?.peran === "KREATOR"
      ? "Studio Kreator"
      : "Kokpit UMKM";

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set("q", searchQ.trim());
    if (district) params.set("kec", district);
    const qs = params.toString();
    router.push(qs ? `/etalase?${qs}` : "/etalase");
  }

  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] w-full border-b border-[var(--color-rule)] bg-[var(--surface-nav-solid)] no-print relative">
      <ScrollProgressLine />
      <div className="container-page">
        <nav
          aria-label="Navigasi utama marketplace"
          className="flex items-center justify-between gap-3 lg:gap-5 min-h-[var(--banner-height)]"
        >
          {/* Left: Brand Identity */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[var(--color-ink)] no-underline font-bold tracking-tight py-2 shrink-0"
            aria-label="Pasar Lokal Pintar Beranda"
          >
            <BrandMark size={34} />
            <span className="title-3 font-extrabold text-[var(--color-ink)]">
              Pasar Lokal <span className="text-[var(--color-accent)]">Pintar</span>
            </span>
          </Link>

          {/* Center: Integrated Search-First Bar + Semarang District Picker */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Cari produk atau gerai UMKM"
            className="hidden md:flex flex-1 max-w-[520px] items-center rounded-full border border-[var(--color-rule-2)] bg-[var(--color-paper)] p-1 focus-within:border-[var(--color-accent)] focus-within:bg-[var(--color-paper-elevated)] transition-colors"
          >
            <div className="relative flex-1 flex items-center min-w-0">
              <MagnifyingGlass
                size={16}
                weight="bold"
                aria-hidden="true"
                className="ml-3 text-[var(--color-muted)] shrink-0"
              />
              <label htmlFor="global-nav-search" className="visually-hidden">
                Cari makanan, kerajinan, atau toko
              </label>
              <input
                id="global-nav-search"
                type="search"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Cari kopi, lumpia, batik, keramik…"
                className="w-full bg-transparent border-0 px-2.5 py-1.5 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none"
              />
            </div>

            <div className="hidden xl:flex items-center border-l border-[var(--color-rule)] pl-2.5 pr-1">
              <MapPin size={14} weight="fill" className="text-[var(--color-accent)] shrink-0 mr-1" aria-hidden="true" />
              <label htmlFor="global-nav-district" className="visually-hidden">
                Pilih kecamatan
              </label>
              <select
                id="global-nav-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="bg-transparent border-0 text-xs font-semibold text-[var(--color-ink-2)] py-1 pr-1 cursor-pointer focus:outline-none"
              >
                {DISTRICTS.map((d) => (
                  <option key={d.label} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              aria-label="Cari sekarang"
              className="inline-flex items-center justify-center h-8 px-3.5 rounded-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white text-xs font-semibold cursor-pointer transition-colors shrink-0"
            >
              Cari
            </button>
          </form>

          {/* Right: Compact Links + Role Actions */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-3.5">
              {NAV_LINKS.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex items-center min-h-[var(--banner-height)] body-5 no-underline transition-colors",
                      active
                        ? "text-[var(--color-accent)] font-bold"
                        : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)]"
                    )}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <motion.span
                        layoutId={reduced ? undefined : "public-nav-active-bar"}
                        transition={{ duration: reduced ? 0 : 0.24, ease: [0.2, 0.8, 0.2, 1] }}
                        className="absolute inset-x-0 bottom-[-1px] h-[2.5px] rounded-full bg-[var(--color-accent)]"
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openCommandPalette}
              title="Pintasan Cepat (Ctrl+K)"
              aria-label="Buka pintasan cepat Ctrl+K"
              className="inline-flex items-center justify-center h-9 w-9 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:border-[var(--att-iris)] hover:text-[var(--color-accent)] transition-colors cursor-pointer"
            >
              <Command size={16} weight="regular" aria-hidden="true" />
            </button>

            {currentUser ? (
              <Button href={workspaceHref} variant="primary" size="md">
                <Storefront size={16} weight="bold" aria-hidden="true" />
                <span>{workspaceLabel}</span>
                <ArrowRight size={15} weight="bold" className="m-arrow" aria-hidden="true" />
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button href="/masuk" variant="quiet" size="md">
                  Masuk
                </Button>
                <Button href="/daftar" variant="primary" size="md">
                  <span>Buka Toko</span>
                  <ArrowRight size={15} weight="bold" className="m-arrow" aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>

          {/* Mobile & Tablet Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Cari produk atau menu cepat"
              className="inline-flex md:hidden items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-[var(--color-rule-2)] bg-[var(--color-paper)] text-[var(--color-ink-2)] text-xs font-medium cursor-pointer"
            >
              <MagnifyingGlass size={15} weight="bold" className="text-[var(--color-accent)]" aria-hidden="true" />
              <span>Cari…</span>
            </button>

            <button
              type="button"
              className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper-elevated)] text-[var(--color-ink)] cursor-pointer"
              aria-expanded={mobileOpen}
              aria-controls="mobile-public-nav"
              aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              onClick={() => setMenuPath((prev) => (prev === pathname ? null : pathname))}
            >
              <HamburgerGlyph open={mobileOpen} reduced={reduced} />
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-public-nav"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduced ? 0 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="lg:hidden border-t border-[var(--color-rule)] bg-[var(--color-paper-elevated)] p-5 shadow-[var(--shadow-float)] space-y-4"
          >
            <form onSubmit={handleSearchSubmit} className="flex gap-2 md:hidden">
              <input
                type="search"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Cari kopi, lumpia, batik, keramik…"
                className="input-field flex-1 min-h-[42px]"
              />
              <button type="submit" className="btn btn--primary btn--sm px-4">
                Cari
              </button>
            </form>

            <div className="flex flex-col divide-y divide-[var(--color-rule)]">
              {[...NAV_LINKS, ...(currentUser ? [] : [{ href: "/masuk", label: "Masuk Akun" }])].map(
                (item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuPath(null)}
                    className="flex items-center justify-between min-h-[48px] title-3 text-[var(--color-ink)] no-underline hover:text-[var(--color-accent)]"
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={16} weight="regular" className="text-[var(--color-muted)]" aria-hidden="true" />
                  </Link>
                )
              )}
            </div>

            <div className="pt-2">
              {currentUser ? (
                <Button href={workspaceHref} variant="primary" size="lg" className="w-full">
                  <span>
                    {workspaceLabel} ({currentUser.nama})
                  </span>
                  <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
                </Button>
              ) : (
                <Button href="/daftar" variant="primary" size="lg" className="w-full">
                  <span>Buka Toko UMKM / Kreator Gratis</span>
                  <ArrowRight size={16} weight="bold" className="m-arrow" aria-hidden="true" />
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function HamburgerGlyph({ open, reduced }: { open: boolean; reduced: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <motion.line
        x1="3"
        x2="17"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        animate={open ? { y1: 10, y2: 10, rotate: 45 } : { y1: 6, y2: 6, rotate: 0 }}
        transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: "10px", originY: "10px" }}
      />
      <motion.line
        x1="3"
        x2="17"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        animate={open ? { opacity: 0, y1: 10, y2: 10 } : { opacity: 1, y1: 10, y2: 10 }}
        transition={{ duration: reduced ? 0 : 0.16, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.line
        x1="3"
        x2="17"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        animate={open ? { y1: 10, y2: 10, rotate: -45 } : { y1: 14, y2: 14, rotate: 0 }}
        transition={{ duration: reduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: "10px", originY: "10px" }}
      />
    </svg>
  );
}

export function PublicNavbarSkeleton() {
  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] w-full border-b border-[var(--color-rule)] bg-[var(--surface-nav-solid)]">
      <div className="container-page">
        <div
          aria-hidden="true"
          className="flex items-center justify-between gap-4 min-h-[var(--banner-height)]"
        >
          <span className="inline-flex items-center gap-2.5 py-2">
            <BrandMark size={34} />
            <span className="title-3 font-extrabold text-[var(--color-ink)]">
              Pasar Lokal Pintar
            </span>
          </span>
          <div className="hidden md:block h-10 flex-1 max-w-[460px] rounded-full bg-[var(--color-paper-2)]" />
          <div className="h-10 w-36 rounded-[var(--radius-input)] bg-[var(--color-paper-2)]" />
        </div>
      </div>
    </header>
  );
}
