"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  BookmarkSimple,
  Briefcase,
  House,
  Storefront,
  UserCircle,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const BOOKMARK_STORAGE_KEY = "plp:bookmarked-umkm";
const BOOKMARK_EVENT = "plp:bookmarks-changed";

function subscribeBookmarks(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(BOOKMARK_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(BOOKMARK_EVENT, cb);
  };
}

function getBookmarkCount(): number {
  try {
    const raw = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
    if (!raw) return 0;
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.length : 0;
  } catch {
    return 0;
  }
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const prefersReduced = Boolean(useReducedMotion());
  const savedCount = React.useSyncExternalStore(subscribeBookmarks, getBookmarkCount, () => 0);

  // Hide on workspace dashboards (/umkm/*, /kreator, /admin/*)
  const isWorkspace =
    pathname.startsWith("/umkm") ||
    pathname === "/kreator" ||
    pathname.startsWith("/kreator/") ||
    pathname.startsWith("/admin");

  if (isWorkspace) return null;

  const tabs = [
    { href: "/", label: "Beranda", icon: House, active: pathname === "/" },
    {
      href: "/etalase",
      label: "Katalog",
      icon: Storefront,
      active: pathname.startsWith("/etalase"),
    },
    {
      href: "/etalase?tersimpan=1",
      label: "Disimpan",
      icon: BookmarkSimple,
      active: false,
      badge: savedCount,
    },
    {
      href: "/untuk-umkm",
      label: "Untuk UMKM",
      icon: Briefcase,
      active: pathname.startsWith("/untuk-umkm"),
    },
    {
      href: "/masuk",
      label: "Akun",
      icon: UserCircle,
      active: pathname.startsWith("/masuk") || pathname.startsWith("/daftar"),
    },
  ];

  return (
    <nav
      aria-label="Navigasi cepat seluler"
      className="mobile-public-dock md:hidden fixed inset-x-3 bottom-2.5 z-[var(--z-sticky-nav)] pb-[env(safe-area-inset-bottom,0px)] no-print"
    >
      <div className="rounded-2xl border border-[var(--color-navy-rule)] bg-[var(--att-midnight)] px-2 py-1.5 shadow-[var(--shadow-float)] grid grid-cols-5 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.label}
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center min-h-[48px] rounded-xl no-underline transition-colors",
                tab.active
                  ? "text-[var(--color-accent-ink)] font-semibold"
                  : "text-[var(--color-on-navy-muted)] hover:text-[var(--color-accent-ink)]"
              )}
            >
              {tab.active && (
                <motion.span
                  layoutId={prefersReduced ? undefined : "mobile-dock-pill"}
                  transition={{ type: "spring", stiffness: 440, damping: 32 }}
                  className="absolute inset-0.5 rounded-xl bg-[var(--att-cobalt)]"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center">
                <Icon size={20} weight={tab.active ? "fill" : "regular"} aria-hidden="true" />
                {typeof tab.badge === "number" && tab.badge > 0 && (
                  <motion.span
                    key={tab.badge}
                    initial={prefersReduced ? false : { scale: 0.7 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[var(--att-rose)] text-[var(--att-midnight)] font-mono text-[11px] font-bold flex items-center justify-center num"
                  >
                    {tab.badge}
                  </motion.span>
                )}
              </span>
              <span className="relative z-10 text-[10.5px] leading-tight mt-0.5 truncate max-w-full px-1">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

