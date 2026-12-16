"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  ChartBar,
  ClockCounterClockwise,
  Compass,
  FileText,
  List,
  MagnifyingGlass,
  Moon,
  Package,
  Palette,
  ShieldCheck,
  SignOut,
  SlidersHorizontal,
  SquaresFour,
  Storefront,
  Sun,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { BrandMark } from "@/components/ui/BrandMark";
import { openCommandPalette } from "@/components/ui/CommandPalette";
import { useWibNow } from "@/lib/use-wib-clock";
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
    tabKey?: string;
  }>;
}

function getNavGroupsByRole(peran: UserRole): NavGroup[] {
  if (peran === "UMKM") {
    return [
      {
        title: "Ringkasan Usaha",
        items: [
          { href: "/umkm", label: "Kokpit 3 Tahap", icon: <SquaresFour size={18} weight="duotone" />, exact: true },
        ],
      },
      {
        title: "1. Toko, Tema & QR",
        items: [
          { href: "/umkm/etalase", label: "Tema Toko & Produk", icon: <Storefront size={18} weight="duotone" /> },
        ],
      },
      {
        title: "2. Upgrade Visual Kreator",
        items: [
          { href: "/umkm/kreator/permintaan-baru", label: "Buat Brief Kreator", icon: <Palette size={18} weight="duotone" /> },
          { href: "/kreator-lokal?smart=1", label: "Galeri Kreator SAW", icon: <Compass size={18} weight="duotone" /> },
        ],
      },
      {
        title: "3. Operasional & Pasokan",
        items: [
          { href: "/umkm/supplier", label: "Daftar Pemasok", icon: <Package size={18} weight="duotone" />, exact: true },
          { href: "/umkm/supplier/rekomendasi", label: "Bandingkan Pemasok", icon: <SlidersHorizontal size={18} weight="duotone" /> },
          { href: "/umkm/stok", label: "Prediksi Stok Harian", icon: <ChartBar size={18} weight="duotone" /> },
          { href: "/umkm/riwayat", label: "Riwayat Keputusan", icon: <ClockCounterClockwise size={18} weight="duotone" /> },
        ],
      },
      {
        title: "Panggung Publik",
        items: [
          { href: "/etalase", label: "Marketplace Publik", icon: <Storefront size={18} weight="duotone" /> },
          { href: "/dampak", label: "Laporan Dampak", icon: <ChartBar size={18} weight="duotone" /> },
        ],
      },
    ];
  }
  if (peran === "KREATOR") {
    return [
      {
        title: "Studio Kreator",
        items: [
          { href: "/kreator", label: "Ringkasan & SAW", icon: <SquaresFour size={18} weight="duotone" />, exact: true, tabKey: "ringkasan" },
          { href: "/kreator?tab=pesanan", label: "Pesanan Masuk UMKM", icon: <Briefcase size={18} weight="duotone" />, exact: true, tabKey: "pesanan" },
          { href: "/kreator?tab=bursa-brief", label: "Bursa Brief Terbuka", icon: <FileText size={18} weight="duotone" />, exact: true, tabKey: "bursa-brief" },
          { href: "/kreator?tab=studio", label: "Paket & Portofolio", icon: <Palette size={18} weight="duotone" />, exact: true, tabKey: "studio" },
        ],
      },
      {
        title: "Marketplace Publik",
        items: [
          { href: "/kreator-lokal", label: "Galeri Kreator Publik", icon: <Compass size={18} weight="duotone" /> },
          { href: "/etalase", label: "Katalog UMKM", icon: <Storefront size={18} weight="duotone" /> },
          { href: "/dampak", label: "Laporan Dampak", icon: <ChartBar size={18} weight="duotone" /> },
        ],
      },
    ];
  }
  return [
    {
      title: "Tata Kelola Admin",
      items: [
        { href: "/admin", label: "Kurasi & Master Data", icon: <ShieldCheck size={18} weight="duotone" />, exact: true },
      ],
    },
    {
      title: "Marketplace",
      items: [
        { href: "/dampak", label: "Laporan Dampak SDG 8", icon: <ChartBar size={18} weight="duotone" /> },
        { href: "/etalase", label: "Katalog UMKM", icon: <Compass size={18} weight="duotone" /> },
      ],
    },
  ];
}

const ROLE_LABEL: Record<UserRole, string> = {
  UMKM: "Pemilik UMKM",
  KREATOR: "Kreator Lokal",
  ADMIN: "Kurator Admin",
};

const WORKSPACE_THEME_KEY = "plp:workspace-theme";
const WORKSPACE_THEME_EVENT = "plp:workspace-theme-change";

function subscribeWorkspaceTheme(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(WORKSPACE_THEME_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(WORKSPACE_THEME_EVENT, handler);
  };
}

function getWorkspaceThemeSnapshot(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  try {
    return window.localStorage.getItem(WORKSPACE_THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTabParam = searchParams.get("tab") || "";
  const router = useRouter();
  const prefersReduced = Boolean(useReducedMotion());
  const wibNow = useWibNow();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const workspaceTheme = React.useSyncExternalStore(
    subscribeWorkspaceTheme,
    getWorkspaceThemeSnapshot,
    () => "dark"
  );

  function toggleWorkspaceTheme() {
    const next = workspaceTheme === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(WORKSPACE_THEME_KEY, next);
      window.dispatchEvent(new Event(WORKSPACE_THEME_EVENT));
    } catch {
      // ignore storage quota errors
    }
  }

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

  function isItemActive(href: string, exact?: boolean, tabKey?: string) {
    if (tabKey) {
      return pathname === "/kreator" && (activeTabParam || "ringkasan") === tabKey;
    }
    const baseHref = href.split("?")[0];
    if (exact) return pathname === baseHref;
    return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
  }

  const initials = React.useMemo(() => {
    const parts = user.nama.trim().split(/\s+/);
    return ((parts[0]?.[0] || "P") + (parts[1]?.[0] || "")).toUpperCase();
  }, [user.nama]);

  const wibClockStr = React.useMemo(() => {
    if (!wibNow) return "--:-- WIB";
    const time = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    }).format(wibNow);
    return `${time.replace(".", ":")} WIB`;
  }, [wibNow]);

  return (
    <div
      data-workspace-theme={workspaceTheme}
      className="workspace-scope min-h-screen flex flex-col lg:flex-row bg-[var(--color-paper)] text-[var(--color-ink)] transition-colors duration-200"
    >
      {/* Nexora & Helios Inspired Sleek Bento Left Sidebar (260px) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[var(--color-rule)] bg-[var(--surface-sidebar-solid)] no-print">
        <div className="h-[64px] px-5 border-b border-[var(--color-rule)] flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[var(--color-ink)] no-underline font-bold"
          >
            <BrandMark size={32} />
            <span className="flex flex-col leading-none">
              <span className="body-4 font-extrabold text-[var(--color-ink)]">Pasar Lokal</span>
              <span className="text-[11px] text-[var(--color-muted)] mt-0.5">
                {ROLE_LABEL[user.peran]}
              </span>
            </span>
          </Link>
        </div>

        <nav aria-label="Menu ruang kerja" className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <p className="px-3 text-[11px] font-bold tracking-wide text-[var(--color-muted)]">
                {group.title}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = isItemActive(item.href, item.exact, item.tabKey);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex items-center gap-2.5 min-h-[40px] px-3.5 rounded-xl body-5 no-underline transition-colors",
                          active
                            ? "text-[var(--color-ink)] font-bold"
                            : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={prefersReduced ? undefined : "sidebar-bento-pill"}
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-attitude-pill"
                          />
                        )}
                        <span
                          className={cn(
                            "relative z-10 shrink-0",
                            active ? "text-[var(--att-iris)]" : "text-[var(--color-muted)]"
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

        {/* Bottom Shortcut Card + Logout */}
        <div className="p-3.5 space-y-3 border-t border-[var(--color-rule)]">
          <div className="rounded-2xl p-3.5 bg-[var(--color-paper-2)] border border-[var(--color-rule)] space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-accent)]">
              <Storefront size={14} weight="fill" aria-hidden="true" />
              <span>Etalase Tanpa Komisi</span>
            </div>
            <p className="text-xs text-[var(--color-ink-2)] leading-snug">
              Lihat tampilan toko UMKM dan kreator di panggung publik.
            </p>
            <Link
              href="/etalase"
              className="btn btn--sm w-full bg-[var(--color-paper-elevated)] text-[var(--color-ink)] border border-[var(--color-rule-2)] hover:border-[var(--color-accent)] no-underline"
            >
              <span>Buka Marketplace</span>
              <ArrowRight size={13} weight="bold" className="m-arrow" aria-hidden="true" />
            </Link>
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
      <header className="lg:hidden sticky top-0 z-[var(--z-sticky-nav)] border-b border-[var(--color-rule)] bg-[var(--surface-nav-solid)] no-print">
        <div className="container-page flex items-center justify-between gap-3 min-h-[60px]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--color-ink)] no-underline font-bold shrink-0"
          >
            <BrandMark size={30} />
            <span className="body-1">Pasar Lokal</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleWorkspaceTheme}
              aria-label={workspaceTheme === "dark" ? "Ubah ke mode terang" : "Ubah ke mode malam"}
              className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink)] cursor-pointer"
            >
              {workspaceTheme === "dark" ? <Sun size={18} weight="duotone" /> : <Moon size={18} weight="duotone" />}
            </button>
            <button
              type="button"
              onClick={openCommandPalette}
              aria-label="Navigasi cepat"
              className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink)] cursor-pointer"
            >
              <MagnifyingGlass size={18} weight="regular" />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Tutup menu ruang kerja" : "Buka menu ruang kerja"}
              className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[var(--radius-input)] border border-[var(--color-rule-2)] bg-[var(--color-paper-elevated)] text-[var(--color-ink)] cursor-pointer"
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
              transition={{ duration: prefersReduced ? 0 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
              className="border-t border-[var(--color-rule)] bg-[var(--color-paper-elevated)]"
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
                    <p className="px-2 caption-4 text-[var(--color-muted)] font-semibold">
                      {group.title}
                    </p>
                    {group.items.map((item) => {
                      const active = isItemActive(item.href, item.exact, item.tabKey);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 min-h-[44px] px-3 rounded-xl body-5 no-underline",
                            active
                              ? "bg-attitude-pill text-[var(--color-ink)] font-bold"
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

      {/* Main Bento Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Nexora + Helios + Alex OS Top Workspace Bar */}
        <div className="hidden lg:flex items-center justify-between gap-4 h-[64px] px-8 border-b border-[var(--color-rule)] bg-[var(--surface-nav-solid)] no-print">
          {/* Left: Pill Search Trigger */}
          <button
            type="button"
            onClick={openCommandPalette}
            className="inline-flex items-center justify-between gap-6 min-h-[40px] w-[300px] px-4 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-muted)] hover:border-[var(--color-rule-2)] hover:text-[var(--color-ink)] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="inline-flex items-center gap-2 text-xs font-medium whitespace-nowrap">
              <MagnifyingGlass size={15} weight="bold" aria-hidden="true" />
              <span>Cari menu…</span>
            </span>
            <kbd className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-[var(--color-paper-elevated)] border border-[var(--color-rule)] text-[var(--color-ink-2)]">
              Ctrl K
            </kbd>
          </button>

          {/* Right: Live WIB Digital Clock + Dark/Light Theme Switch + Profile Avatar Chip */}
          <div className="flex items-center gap-3">
            <span
              aria-label="Waktu Indonesia Barat saat ini"
              className="px-3 py-1.5 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)] font-mono text-xs font-bold text-[var(--color-ink)] num"
            >
              {wibClockStr}
            </span>

            <button
              type="button"
              onClick={toggleWorkspaceTheme}
              title={workspaceTheme === "dark" ? "Beralih ke Mode Terang" : "Beralih ke Mode Malam Bento"}
              aria-label={workspaceTheme === "dark" ? "Beralih ke Mode Terang" : "Beralih ke Mode Malam Bento"}
              className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink)] hover:border-[var(--color-accent)] transition-colors cursor-pointer"
            >
              <motion.span
                key={workspaceTheme}
                initial={prefersReduced ? false : { rotate: -90, opacity: 0.4 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ duration: prefersReduced ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                {workspaceTheme === "dark" ? (
                  <Sun size={17} weight="duotone" className="text-[var(--att-rose)]" />
                ) : (
                  <Moon size={17} weight="duotone" className="text-[var(--color-accent)]" />
                )}
              </motion.span>
            </button>

            <div className="flex items-center gap-2.5 pl-2 pr-3.5 py-1 rounded-full border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ background: "var(--grad-attitude-3)" }}
              >
                {initials}
              </span>
              <div className="leading-tight">
                <p className="text-xs font-bold text-[var(--color-ink)]">{user.nama}</p>
                <p className="text-[10.5px] text-[var(--color-muted)]">{ROLE_LABEL[user.peran]}</p>
              </div>
            </div>
          </div>
        </div>

        <main id="main" className="flex-1 py-6 lg:py-7 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1180px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
