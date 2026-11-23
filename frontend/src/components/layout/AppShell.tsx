"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Storefront,
  SignOut,
  List,
  X,
  Compass,
  ClockCounterClockwise,
  Palette,
  Package,
  ChartBar,
  ShieldCheck,
  SquaresFour,
  SlidersHorizontal,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { BrandMark } from "@/components/ui/BrandMark";
import { openCommandPalette } from "@/components/ui/CommandPalette";
import type { UserRole } from "@/lib/auth/session";

interface AppShellProps {
  user: {
    nama: string;
    email: string;
    peran: UserRole;
  };
  children: React.ReactNode;
}

interface NavGroup {
  title: string;
  items: Array<{
    href: string;
    label: string;
    icon: React.ReactNode;
    exact?: boolean;
  }>;
}

function getNavGroupsByRole(peran: UserRole): NavGroup[] {
  if (peran === "UMKM") {
    return [
      {
        title: "Toko & Katalog",
        items: [
          { href: "/umkm", label: "Ringkasan Usaha", icon: <SquaresFour size={18} weight="regular" />, exact: true },
          { href: "/umkm/etalase", label: "Katalog & QR Kasir", icon: <Storefront size={18} weight="regular" /> },
        ],
      },
      {
        title: "Mitra & Bahan Baku",
        items: [
          { href: "/umkm/kreator/permintaan-baru", label: "Cari Fotografer & Desainer", icon: <Palette size={18} weight="regular" /> },
          { href: "/umkm/supplier", label: "Daftar Pemasok Bahan", icon: <Package size={18} weight="regular" />, exact: true },
          { href: "/umkm/supplier/rekomendasi", label: "Bandingkan Pemasok", icon: <SlidersHorizontal size={18} weight="regular" /> },
          { href: "/umkm/stok", label: "Hitung Stok Besok", icon: <ChartBar size={18} weight="regular" /> },
        ],
      },
      {
        title: "Catatan & Publik",
        items: [
          { href: "/umkm/riwayat", label: "Riwayat Pilihan", icon: <ClockCounterClockwise size={18} weight="regular" /> },
          { href: "/etalase", label: "Katalog Publik", icon: <Compass size={18} weight="regular" /> },
          { href: "/dampak", label: "Data Dampak Lokal", icon: <ChartBar size={18} weight="regular" /> },
        ],
      },
    ];
  }
  if (peran === "KREATOR") {
    return [
      {
        title: "Studio Kreator",
        items: [
          { href: "/kreator", label: "Portofolio & Permintaan", icon: <Palette size={18} weight="regular" />, exact: true },
        ],
      },
      {
        title: "Halaman Publik",
        items: [
          { href: "/etalase", label: "Katalog UMKM", icon: <Compass size={18} weight="regular" /> },
          { href: "/dampak", label: "Data Dampak Lokal", icon: <ChartBar size={18} weight="regular" /> },
        ],
      },
    ];
  }
  return [
    {
      title: "Verifikasi & Master",
      items: [
        { href: "/admin", label: "Kurasi Mitra & Data", icon: <ShieldCheck size={18} weight="regular" />, exact: true },
      ],
    },
    {
      title: "Halaman Publik",
      items: [
        { href: "/dampak", label: "Data Dampak Lokal", icon: <ChartBar size={18} weight="regular" /> },
        { href: "/etalase", label: "Katalog UMKM", icon: <Compass size={18} weight="regular" /> },
      ],
    },
  ];
}

const ROLE_LABEL: Record<UserRole, string> = {
  UMKM: "Pemilik UMKM",
  KREATOR: "Kreator Lokal",
  ADMIN: "Kurator Admin",
};

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const navGroups = getNavGroupsByRole(user.peran);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/masuk");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function isItemActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Fixed Frosted Editorial Left Sidebar (260px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[var(--color-rule)] bg-[var(--surface-band-mist)] backdrop-blur-md no-print">
        <div className="p-5 border-b border-[var(--color-rule)] space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[var(--color-ink)] no-underline font-semibold"
          >
            <BrandMark size={32} />
            <span className="flex flex-col leading-none">
              <span className="body-1 text-[var(--color-ink)]">Pasar Lokal</span>
              <span className="caption-4 mt-0.5">{ROLE_LABEL[user.peran]}</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={openCommandPalette}
            className="w-full flex items-center gap-2 min-h-[38px] px-3 rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--surface-elevated)] text-[var(--color-ink-2)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)] transition-colors cursor-pointer"
          >
            <MagnifyingGlass size={15} weight="regular" aria-hidden="true" />
            <span className="caption-4">Cari menu atau fitur</span>
          </button>
        </div>

        <nav aria-label="Menu ruang kerja" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 caption-4 text-[var(--color-muted)]">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isItemActive(item.href, item.exact);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex items-center gap-2.5 min-h-[38px] px-3 rounded-[var(--radius-input)] body-5 no-underline transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)]",
                          active
                            ? "text-[var(--color-ink)] font-semibold"
                            : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper)] hover:text-[var(--color-ink)]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="sidebar-active-pill"
                            transition={
                              prefersReduced
                                ? { duration: 0 }
                                : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
                            }
                            className="absolute inset-0 rounded-[var(--radius-input)] bg-[var(--surface-elevated)] border border-[var(--color-rule)] shadow-[var(--shadow-card)]"
                          />
                        )}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="relative z-10 h-4 w-[3px] -ml-1 rounded-full bg-[var(--color-accent)]"
                          />
                        )}
                        <span
                          className={cn(
                            "relative z-10 shrink-0",
                            active ? "text-[var(--color-accent)]" : "text-[var(--color-muted)]"
                          )}
                        >
                          {item.icon}
                        </span>
                        <span className="relative z-10 truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-[var(--color-rule)] bg-[var(--color-paper)] space-y-3">
          <div className="min-w-0">
            <p className="body-4 text-[var(--color-ink)] truncate">{user.nama}</p>
            <p className="caption-4 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="btn btn--secondary btn--sm w-full justify-center"
          >
            <SignOut size={15} weight="regular" aria-hidden="true" />
            <span>{loggingOut ? "Keluar..." : "Keluar Akun"}</span>
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Top Header */}
      <header className="lg:hidden sticky top-0 z-[var(--z-sticky-nav)] border-b border-[var(--color-rule)] bg-[var(--surface-nav-glass)] backdrop-blur-md no-print">
        <div className="container-page flex items-center justify-between gap-3 min-h-[60px]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--color-ink)] no-underline font-semibold shrink-0"
          >
            <BrandMark size={30} />
            <span className="body-1">Pasar Lokal Pintar</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Navigasi cepat"
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] cursor-pointer"
            >
              <MagnifyingGlass size={18} weight="regular" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Tutup menu ruang kerja" : "Buka menu ruang kerja"}
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] cursor-pointer"
            >
              {menuOpen ? <X size={20} weight="regular" /> : <List size={20} weight="regular" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: prefersReduced ? 0 : -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: prefersReduced ? 0 : -6 }}
              transition={
                prefersReduced
                  ? { duration: 0 }
                  : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
              }
              className="border-t border-[var(--color-rule)] bg-[var(--color-paper)]"
            >
              <div className="px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="pb-3 border-b border-[var(--color-rule)]">
                  <p className="body-4 text-[var(--color-ink)]">{user.nama}</p>
                  <p className="caption-4">
                    {ROLE_LABEL[user.peran]} ({user.email})
                  </p>
                </div>
                {navGroups.map((group) => (
                  <div key={group.title} className="space-y-1">
                    <p className="px-2 caption-4 text-[var(--color-muted)]">
                      {group.title}
                    </p>
                    {group.items.map((item) => {
                      const active = isItemActive(item.href, item.exact);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 min-h-[44px] px-3 rounded-[var(--radius-input)] body-5 no-underline",
                            active
                              ? "bg-[var(--color-accent-subtle)] text-[var(--color-ink)] font-semibold"
                              : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
                          )}
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="btn btn--secondary w-full justify-start"
                >
                  <SignOut size={18} weight="regular" aria-hidden="true" />
                  <span>{loggingOut ? "Keluar..." : "Keluar Akun"}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Workspace Canvas */}
      <main id="main" className="flex-1 min-w-0 py-7 lg:py-9 px-4 sm:px-6 lg:px-10 bg-studio-clean">
        <div className="max-w-[1160px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
