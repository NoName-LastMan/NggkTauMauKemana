"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  ChartBar,
  Compass,
  FileText,
  House,
  MagnifyingGlass,
  Package,
  Palette,
  ShieldCheck,
  SignIn,
  UserCircle,
  X,
} from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

type PaletteScope = "PUBLIC" | "UMKM" | "KREATOR" | "ADMIN";

interface QuickItem {
  id: string;
  label: string;
  hint: string;
  group: string;
  href: string;
  keywords: string;
  scopes: PaletteScope[];
  icon: React.ReactNode;
}

const ALL_ITEMS: QuickItem[] = [
  {
    id: "home",
    label: "Beranda",
    hint: "Halaman utama Bantu UMKM Naik Level",
    group: "Publik",
    href: "/",
    keywords: "beranda home utama",
    scopes: ["PUBLIC", "UMKM", "KREATOR", "ADMIN"],
    icon: <House size={18} weight="regular" />,
  },
  {
    id: "jasa",
    label: "Katalog Jasa Kreator",
    hint: "Cari foto produk, desain logo, kemasan, dan konten promosi",
    group: "Publik",
    href: "/jasa",
    keywords: "jasa katalog kreator foto logo kemasan konten cari",
    scopes: ["PUBLIC", "UMKM", "KREATOR", "ADMIN"],
    icon: <Compass size={18} weight="regular" />,
  },
  {
    id: "dampak",
    label: "Laporan Dampak SDG 8",
    hint: "Ringkasan kolaborasi UMKM dan kreator lokal",
    group: "Publik",
    href: "/dampak",
    keywords: "dampak statistik sdg kolaborasi",
    scopes: ["PUBLIC", "ADMIN"],
    icon: <ChartBar size={18} weight="regular" />,
  },
  {
    id: "masuk",
    label: "Masuk / Daftar Akun",
    hint: "Masuk sebagai UMKM (Pembeli Jasa) atau Kreator (Penjual Jasa)",
    group: "Publik",
    href: "/masuk",
    keywords: "masuk login daftar akun demo",
    scopes: ["PUBLIC"],
    icon: <SignIn size={18} weight="regular" />,
  },
  // UMKM (Pembeli Jasa - hanya tampil di scope UMKM)
  {
    id: "umkm-orders",
    label: "Pesanan Saya",
    hint: "Pantau pesanan aktif, koordinasi WA, dan beri ulasan",
    group: "Menu Pembeli UMKM",
    href: "/umkm",
    keywords: "umkm pesanan aktif selesai ulasan dashboard",
    scopes: ["UMKM"],
    icon: <Briefcase size={18} weight="regular" />,
  },
  {
    id: "umkm-brief",
    label: "Brief Saya",
    hint: "Kelola permintaan jasa terbuka dan pilih pelamar terbaik",
    group: "Menu Pembeli UMKM",
    href: "/umkm/brief",
    keywords: "brief permintaan pelamar penawaran",
    scopes: ["UMKM"],
    icon: <FileText size={18} weight="regular" />,
  },
  {
    id: "umkm-brief-baru",
    label: "Buat Brief Baru",
    hint: "Tulis kebutuhan usaha & anggaran untuk dilamar kreator lokal",
    group: "Menu Pembeli UMKM",
    href: "/umkm/brief/baru",
    keywords: "buat brief baru pesan jasa",
    scopes: ["UMKM"],
    icon: <FileText size={18} weight="regular" />,
  },
  {
    id: "umkm-profil",
    label: "Profil Usaha",
    hint: "Perbarui nama usaha, kontak WhatsApp, dan alamat UMKM",
    group: "Menu Pembeli UMKM",
    href: "/umkm/profil",
    keywords: "profil usaha umkm kontak whatsapp",
    scopes: ["UMKM"],
    icon: <UserCircle size={18} weight="regular" />,
  },
  // KREATOR (Penjual Jasa - hanya tampil di scope KREATOR)
  {
    id: "kreator-orders",
    label: "Pesanan Masuk",
    hint: "Terima atau tanggapi pesanan jasa dari UMKM",
    group: "Menu Penjual Kreator",
    href: "/kreator",
    keywords: "pesanan masuk kreator dashboard order",
    scopes: ["KREATOR"],
    icon: <Briefcase size={18} weight="regular" />,
  },
  {
    id: "kreator-layanan",
    label: "Paket Jasa",
    hint: "Tambah, ubah, atau nonaktifkan paket jasa (Gigs)",
    group: "Menu Penjual Kreator",
    href: "/kreator/layanan",
    keywords: "paket jasa gigs layanan harga",
    scopes: ["KREATOR"],
    icon: <Package size={18} weight="regular" />,
  },
  {
    id: "kreator-brief",
    label: "Cari Brief UMKM",
    hint: "Lihat kebutuhan terbuka dari UMKM dan kirim penawaran",
    group: "Menu Penjual Kreator",
    href: "/kreator/brief",
    keywords: "brief terbuka lamar penawaran proposal",
    scopes: ["KREATOR"],
    icon: <FileText size={18} weight="regular" />,
  },
  {
    id: "kreator-profil",
    label: "Profil & Portofolio",
    hint: "Kelola bio studio, kontak WA, dan galeri karya",
    group: "Menu Penjual Kreator",
    href: "/kreator/profil",
    keywords: "profil portofolio karya studio kreator",
    scopes: ["KREATOR"],
    icon: <Palette size={18} weight="regular" />,
  },
  // ADMIN (Kurator - hanya tampil di scope ADMIN)
  {
    id: "admin-home",
    label: "Kurasi & Verifikasi",
    hint: "Verifikasi akun UMKM, kreator, dan kelola master kategori/lokasi",
    group: "Menu Kurator Admin",
    href: "/admin",
    keywords: "admin verifikasi kurasi kategori lokasi",
    scopes: ["ADMIN"],
    icon: <ShieldCheck size={18} weight="regular" />,
  },
];

function detectScopeFromPathname(pathname: string): PaletteScope {
  if (pathname.startsWith("/umkm")) return "UMKM";
  if (pathname === "/kreator" || pathname.startsWith("/kreator/")) return "KREATOR";
  if (pathname.startsWith("/admin")) return "ADMIN";
  return "PUBLIC";
}

export function openCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("plp:open-command-palette"));
  }
}

export function CommandPalette() {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  const scope = detectScopeFromPathname(pathname || "/");

  const closePalette = React.useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => {
      previousFocusRef.current?.focus();
    });
  }, []);

  const openPalette = React.useCallback(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  }, []);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            previousFocusRef.current = document.activeElement as HTMLElement | null;
            setQuery("");
            setActiveIndex(0);
            return true;
          }
          requestAnimationFrame(() => previousFocusRef.current?.focus());
          return false;
        });
      } else if (e.key === "Escape") {
        setOpen((prev) => {
          if (prev) {
            requestAnimationFrame(() => previousFocusRef.current?.focus());
          }
          return false;
        });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("plp:open-command-palette", openPalette);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("plp:open-command-palette", openPalette);
    };
  }, [openPalette]);

  React.useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [open]);

  const scopedItems = React.useMemo(
    () => ALL_ITEMS.filter((item) => item.scopes.includes(scope)),
    [scope]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scopedItems;
    return scopedItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.keywords.includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, scopedItems]);

  function selectItem(item: QuickItem) {
    setOpen(false);
    router.push(item.href);
  }

  function handleInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      selectItem(filtered[activeIndex]);
    }
  }

  const activeItem = filtered[activeIndex];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }
          }
          className="fixed inset-0 z-[var(--z-modal)] bg-[var(--color-backdrop)] flex items-start justify-center pt-[12vh] px-4 no-print"
          onClick={closePalette}
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Cepat Pasar Lokal Pintar"
        >
          <motion.div
            initial={{ opacity: 0, scale: prefersReduced ? 1 : 0.97, y: prefersReduced ? 0 : 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: prefersReduced ? 1 : 0.97, y: prefersReduced ? 0 : 6 }}
            transition={
              prefersReduced
                ? { duration: 0 }
                : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
            }
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[var(--radius-card)] border border-[var(--color-rule-2)] bg-[var(--surface-elevated)] shadow-[var(--shadow-float)] overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-rule)]">
              <MagnifyingGlass size={20} weight="regular" className="text-[var(--color-accent)] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-controls="command-palette-list"
                aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
                aria-label="Cari halaman atau menu"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Cari menu atau katalog jasa..."
                className="w-full bg-transparent text-[var(--color-ink)] placeholder:text-[var(--color-muted)] body-3 focus:outline-none min-h-[36px]"
              />
              <button
                type="button"
                onClick={closePalette}
                aria-label="Tutup navigasi cepat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--color-muted)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)] cursor-pointer shrink-0"
              >
                <X size={16} weight="regular" aria-hidden="true" />
              </button>
            </div>

            <div
              id="command-palette-list"
              role="listbox"
              aria-label="Daftar tujuan cepat"
              className="max-h-[54vh] overflow-y-auto p-2 space-y-1"
            >
              {filtered.length === 0 ? (
                <p className="py-8 text-center body-6 text-[var(--color-muted)]">
                  Tidak ada tujuan yang cocok untuk &quot;{query}&quot;.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const selected = idx === activeIndex;
                  const showGroupHeader = idx === 0 || filtered[idx - 1].group !== item.group;
                  return (
                    <React.Fragment key={item.id}>
                      {showGroupHeader && (
                        <p className="px-3 pt-2.5 pb-1 caption-4 text-[var(--color-muted)]">
                          {item.group}
                        </p>
                      )}
                      <button
                        id={`cmd-opt-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => selectItem(item)}
                        className={cn(
                          "w-full text-left px-3 py-2.5 rounded-[8px] flex items-center justify-between gap-3 cursor-pointer transition-colors duration-[var(--dur-micro)]",
                          selected
                            ? "bg-[var(--color-accent-subtle)] text-[var(--color-ink)]"
                            : "text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)]"
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={cn(
                              "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border",
                              selected
                                ? "border-[var(--color-accent)] bg-[var(--surface-elevated)] text-[var(--color-accent)]"
                                : "border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[var(--color-ink-2)]"
                            )}
                          >
                            {item.icon}
                          </span>
                          <div className="min-w-0">
                            <p className="body-4 text-[var(--color-ink)] truncate">{item.label}</p>
                            <p className="caption-4 truncate">{item.hint}</p>
                          </div>
                        </div>
                        <ArrowRight
                          size={15}
                          weight="regular"
                          aria-hidden="true"
                          className={cn(
                            "shrink-0 transition-opacity",
                            selected ? "opacity-100 text-[var(--color-accent)]" : "opacity-30"
                          )}
                        />
                      </button>
                    </React.Fragment>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-[var(--color-rule)] bg-[var(--color-paper-2)] flex items-center justify-between gap-2 caption-4">
              <span>Gunakan panah atas/bawah dan Enter untuk berpindah instan</span>
              <span className="font-mono text-[11px] text-[var(--color-ink-2)]">Esc untuk tutup</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
