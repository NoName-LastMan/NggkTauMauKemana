"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import type { UserRole } from "@/lib/auth/session";

interface AppShellProps {
  user: {
    nama: string;
    email: string;
    peran: UserRole;
  };
  children: React.ReactNode;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  exact?: boolean;
}

function getNavByRole(peran: UserRole): NavItem[] {
  if (peran === "UMKM") {
    return [
      { href: "/umkm", label: "Beranda", icon: <SquaresFour size={18} weight="regular" />, exact: true },
      { href: "/umkm/etalase", label: "Kelola Etalase", icon: <Storefront size={18} weight="regular" /> },
      {
        href: "/umkm/kreator/permintaan-baru",
        label: "Bursa Kreator",
        icon: <Palette size={18} weight="regular" />,
      },
      { href: "/umkm/supplier", label: "Supplier & Stok", icon: <Package size={18} weight="regular" /> },
      {
        href: "/umkm/riwayat",
        label: "Riwayat Keputusan",
        icon: <ClockCounterClockwise size={18} weight="regular" />,
      },
    ];
  }
  if (peran === "KREATOR") {
    return [
      { href: "/kreator", label: "Portofolio & Permintaan", icon: <Palette size={18} weight="regular" />, exact: true },
      { href: "/etalase", label: "Lihat Etalase Publik", icon: <Compass size={18} weight="regular" /> },
    ];
  }
  return [
    { href: "/admin", label: "Verifikasi & Master", icon: <ShieldCheck size={18} weight="regular" />, exact: true },
    { href: "/dampak", label: "Dampak Lokal", icon: <ChartBar size={18} weight="regular" /> },
    { href: "/etalase", label: "Etalase Publik", icon: <Compass size={18} weight="regular" /> },
  ];
}

const ROLE_LABEL: Record<UserRole, string> = {
  UMKM: "Pemilik UMKM",
  KREATOR: "Kreator Lokal",
  ADMIN: "Pengelola Admin",
};

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const navItems = getNavByRole(user.peran);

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

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-paper)]">
      <header className="sticky top-0 z-[var(--z-sticky-nav)] border-b border-[var(--color-rule)] bg-[var(--color-paper)]">
        <div className="container-page flex items-center justify-between gap-4 min-h-[64px]">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-[var(--color-ink)] no-underline font-semibold shrink-0"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--color-accent)] text-[var(--color-accent-ink)]">
                <Storefront size={18} weight="regular" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline body-1">Pasar Lokal Pintar</span>
            </Link>

            <span className="hidden lg:inline-flex items-center px-2.5 py-1 rounded-[var(--radius-pill)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] caption-4 text-[var(--color-ink-2)]">
              {ROLE_LABEL[user.peran]}
            </span>
          </div>

          <nav aria-label="Menu ruang kerja" className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 min-h-[38px] px-3 rounded-[var(--radius-input)] body-5 no-underline transition-colors duration-[var(--dur-short)] ease-[var(--ease-out)]",
                    active
                      ? "bg-[var(--color-accent-subtle)] text-[var(--color-ink)] font-semibold"
                      : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]"
                  )}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex flex-col items-end text-right mr-1">
              <span className="body-4 text-[var(--color-ink)] leading-tight">{user.nama}</span>
              <span className="caption-4 leading-tight">{ROLE_LABEL[user.peran]}</span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="hidden sm:inline-flex btn btn--secondary btn--sm hit-target"
            >
              <SignOut size={16} weight="regular" aria-hidden="true" />
              <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Tutup menu ruang kerja" : "Buka menu ruang kerja"}
              className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-[var(--radius-input)] border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink)] cursor-pointer"
            >
              {menuOpen ? <X size={20} weight="regular" /> : <List size={20} weight="regular" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-[var(--color-rule)] bg-[var(--color-paper)] px-4 py-4 flex flex-col gap-1.5">
            {navItems.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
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
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-2 btn btn--secondary w-full justify-start"
            >
              <SignOut size={18} weight="regular" aria-hidden="true" />
              <span>{loggingOut ? "Keluar..." : "Keluar Akun"}</span>
            </button>
          </div>
        )}
      </header>

      <main id="main" className="flex-1 py-8">
        <div className="container-page">{children}</div>
      </main>
    </div>
  );
}

