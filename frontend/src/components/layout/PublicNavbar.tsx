"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { BrandMark } from "@/components/ui/BrandMark";
import { openCommandPalette } from "@/components/ui/CommandPalette";

interface PublicNavbarProps {
  currentUser?: {
    nama: string;
    peran: "UMKM" | "KREATOR" | "ADMIN";
  } | null;
}

const NAV_LINKS = [
  { href: "/etalase", label: "Etalase UMKM" },
  { href: "/dampak", label: "Dampak Lokal" },
];

export function PublicNavbar({ currentUser }: PublicNavbarProps) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [menuPath, setMenuPath] = React.useState<string | null>(null);
  const mobileOpen = menuPath === pathname;

  const workspaceHref =
    currentUser?.peran === "ADMIN"
      ? "/admin"
      : currentUser?.peran === "KREATOR"
      ? "/kreator"
      : "/umkm";

  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] pt-3 px-4 sm:px-6 pointer-events-none no-print">
      <div className="container-page px-0">
        <nav
          aria-label="Navigasi utama"
          className="pointer-events-auto flex items-center justify-between gap-4 min-h-[62px] px-4 sm:px-5 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)]"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[var(--color-ink)] no-underline font-semibold tracking-tight py-2"
            aria-label="Pasar Lokal Pintar Beranda"
          >
            <BrandMark size={32} />
            <span className="title-3 font-semibold text-[var(--color-ink)]">
              Pasar Lokal Pintar
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex items-center min-h-[40px] px-3.5 rounded-[var(--radius-input)] body-5 no-underline transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)]",
                    active
                      ? "text-[var(--color-ink)] font-semibold"
                      : "text-[var(--color-ink-2)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={reduced ? undefined : "public-nav-active"}
                      transition={{ duration: reduced ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-[var(--radius-input)] bg-[var(--color-paper-2)] border border-[var(--color-rule)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Buka navigasi cepat (Ctrl+K)"
              className="inline-flex items-center gap-2 min-h-[40px] px-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)] transition-colors duration-[var(--dur-short)] cursor-pointer"
            >
              <MagnifyingGlass size={15} weight="regular" aria-hidden="true" />
              <span className="caption-4 text-[var(--color-ink-2)]">Lompat</span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[var(--color-muted)]">
                Ctrl K
              </kbd>
            </button>

            {currentUser ? (
              <Button href={workspaceHref} variant="primary" size="md">
                Buka Ruang Kerja
              </Button>
            ) : (
              <>
                <Button href="/masuk" variant="quiet" size="md">
                  Masuk
                </Button>
                <Button href="/daftar" variant="primary" size="md">
                  Daftar Usaha
                </Button>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Buka navigasi cepat"
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] cursor-pointer"
            >
              <MagnifyingGlass size={18} weight="regular" aria-hidden="true" />
            </button>

            <button
              type="button"
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] cursor-pointer"
              aria-expanded={mobileOpen}
              aria-controls="mobile-public-nav"
              aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              onClick={() => setMenuPath((prev) => (prev === pathname ? null : pathname))}
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <motion.line
                  x1="3"
                  x2="17"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  animate={mobileOpen ? { y1: 10, y2: 10, rotate: 45 } : { y1: 6, y2: 6, rotate: 0 }}
                  transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                  style={{ originX: "10px", originY: "10px" }}
                />
                <motion.line
                  x1="3"
                  x2="17"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  animate={mobileOpen ? { opacity: 0, y1: 10, y2: 10 } : { opacity: 1, y1: 10, y2: 10 }}
                  transition={{ duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.line
                  x1="3"
                  x2="17"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  animate={mobileOpen ? { y1: 10, y2: 10, rotate: -45 } : { y1: 14, y2: 14, rotate: 0 }}
                  transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                  style={{ originX: "10px", originY: "10px" }}
                />
              </svg>
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-public-nav"
            initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto md:hidden fixed inset-0 top-[84px] z-[var(--z-sticky-nav)] bg-[var(--color-paper)] border-t border-[var(--color-rule)] p-6 flex flex-col justify-between overflow-y-auto"
          >
            <div className="flex flex-col gap-2">
              {[...NAV_LINKS, ...(currentUser ? [] : [{ href: "/masuk", label: "Masuk Akun" }])].map(
                (item, idx) => (
                  <motion.div
                    key={item.href}
                    initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : {
                            duration: 0.35,
                            delay: Math.min(idx * 0.06, 0.36),
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMenuPath(null)}
                      className="flex items-center min-h-[48px] px-4 rounded-[var(--radius-input)] title-2 text-[var(--color-ink)] no-underline hover:bg-[var(--color-paper-2)]"
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                )
              )}
            </div>

            <div className="pt-6 border-t border-[var(--color-rule)] flex flex-col gap-3">
              {currentUser ? (
                <Button href={workspaceHref} variant="primary" size="lg" className="w-full">
                  Buka Ruang Kerja ({currentUser.nama})
                </Button>
              ) : (
                <Button href="/daftar" variant="primary" size="lg" className="w-full">
                  Daftar Usaha atau Kreator
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function PublicNavbarSkeleton() {
  return (
    <header className="sticky top-0 z-[var(--z-sticky-nav)] pt-3 px-4 sm:px-6 pointer-events-none">
      <div className="container-page px-0">
        <div
          aria-hidden="true"
          className="pointer-events-auto flex items-center justify-between gap-4 min-h-[62px] px-4 sm:px-5 rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] shadow-[var(--shadow-card)]"
        >
          <span className="inline-flex items-center gap-2.5 py-2">
            <BrandMark size={32} />
            <span className="title-3 font-semibold text-[var(--color-ink)]">
              Pasar Lokal Pintar
            </span>
          </span>
          <div className="h-9 w-36 rounded-[var(--radius-input)] bg-[var(--color-paper-2)]" />
        </div>
      </div>
    </header>
  );
}
