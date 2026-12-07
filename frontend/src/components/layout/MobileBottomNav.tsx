"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Compass, House, UserCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export function MobileBottomNav() {
  const pathname = usePathname();
  const prefersReduced = Boolean(useReducedMotion());

  // Sembunyikan di ruang kerja yang sudah memiliki menu drawer sendiri
  const isWorkspace =
    pathname.startsWith("/umkm") ||
    pathname === "/kreator" ||
    pathname.startsWith("/kreator/") ||
    pathname.startsWith("/admin");

  if (isWorkspace) return null;

  const tabs = [
    { href: "/", label: "Beranda", icon: House, active: pathname === "/" },
    {
      href: "/jasa",
      label: "Cari Jasa",
      icon: Compass,
      active: pathname.startsWith("/jasa"),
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
      <div className="rounded-2xl border border-[var(--color-navy-rule)] bg-[var(--att-midnight)] px-2 py-1.5 shadow-[var(--shadow-float)] grid grid-cols-3 gap-1">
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
