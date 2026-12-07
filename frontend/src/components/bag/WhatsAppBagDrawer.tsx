"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ClipboardText,
  Minus,
  Plus,
  Trash,
  WhatsappLogo,
  X,
} from "@phosphor-icons/react";
import {
  addWaBagItem,
  clearWaBagAll,
  clearWaBagStore,
  getServerWaBagSnapshot,
  getWaBagSnapshot,
  groupWaBagByStore,
  subscribeWaBag,
} from "@/lib/wa-bag-store";
import { buildMultiItemWhatsAppHref } from "@/lib/whatsapp-order";
import { formatRupiah, sanitizeContactHref } from "@/lib/validators";

const HIDDEN_PREFIXES = [
  "/umkm",
  "/kreator",
  "/admin",
  "/masuk",
  "/daftar",
  "/menunggu-verifikasi",
  "/akses-ditolak",
];

export function WhatsAppBagDrawer() {
  const pathname = usePathname() || "/";
  const prefersReduced = Boolean(useReducedMotion());
  const entries = React.useSyncExternalStore(
    subscribeWaBag,
    getWaBagSnapshot,
    getServerWaBagSnapshot
  );
  const [open, setOpen] = React.useState(false);
  const [buyerNote, setBuyerNote] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const hiddenRoute = HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (hiddenRoute || entries.length === 0) return null;

  const groups = groupWaBagByStore(entries);
  const totalItems = groups.reduce((acc, g) => acc + g.totalItems, 0);
  const grandTotal = groups.reduce((acc, g) => acc + g.estimatedTotal, 0);

  return (
    <div className="fixed z-[var(--z-sticky-nav)] right-4 sm:right-6 bottom-20 lg:bottom-6 no-print flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Laci catatan belanja WhatsApp"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 10 }}
            transition={{ duration: prefersReduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-[min(calc(100vw-2rem),410px)] max-h-[72vh] overflow-hidden brutalist-card rounded-[14px] flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-[var(--color-rule)] bg-[var(--color-paper-2)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ClipboardText
                  size={18}
                  weight="fill"
                  aria-hidden="true"
                  className="text-[var(--color-accent)] shrink-0"
                />
                <div className="min-w-0">
                  <p className="body-4 font-extrabold text-[var(--color-ink)] truncate">
                    Catatan Belanja WA ({totalItems} item)
                  </p>
                  <p className="text-[11px] text-[var(--color-muted)]">
                    Dikelompokkan per toko / 0% potongan komisi
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    clearWaBagAll();
                    setOpen(false);
                  }}
                  className="px-2 py-1 rounded-[6px] text-[11px] font-bold text-[var(--btn-danger-ink)] hover:bg-[var(--btn-danger-bg)] cursor-pointer"
                >
                  Hapus semua
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup laci catatan belanja"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] fx-bevel-light text-[var(--color-ink)] cursor-pointer"
                >
                  <X size={15} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Grouped Stores */}
            <div className="p-4 space-y-4 overflow-y-auto flex-1">
              <div>
                <label htmlFor="bag-buyer-note" className="visually-hidden">
                  Catatan singkat untuk penjual
                </label>
                <input
                  id="bag-buyer-note"
                  type="text"
                  value={buyerNote}
                  onChange={(e) => setBuyerNote(e.target.value)}
                  placeholder="Catatan global (mis. ambil jam 16.00)..."
                  className="input-field min-h-[38px] text-xs"
                />
              </div>

              {groups.map((group, idx) => {
                const baseHref = sanitizeContactHref(group.storeContact);
                const waHref = buildMultiItemWhatsAppHref({
                  baseHref,
                  umkmNama: group.storeName,
                  items: group.items.map((it) => ({
                    id: it.productId,
                    nama: it.productName,
                    harga: it.harga,
                    qty: it.qty,
                  })),
                  buyerNote,
                });

                return (
                  <div
                    key={group.storeSlug}
                    className="rounded-[10px] border border-[var(--color-rule)] bg-[var(--color-paper)] p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--color-rule)]">
                      <Link
                        href={`/etalase/${group.storeSlug}`}
                        onClick={() => setOpen(false)}
                        className="body-4 font-bold text-[var(--color-ink)] hover:text-[var(--color-accent)] truncate no-underline"
                      >
                        0{idx + 1} / {group.storeName}
                      </Link>
                      <button
                        type="button"
                        onClick={() => clearWaBagStore(group.storeSlug)}
                        aria-label={`Hapus catatan toko ${group.storeName}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-[var(--color-muted)] hover:text-[var(--btn-danger-ink)] cursor-pointer shrink-0"
                      >
                        <Trash size={14} weight="regular" aria-hidden="true" />
                      </button>
                    </div>

                    <ul className="space-y-2">
                      {group.items.map((item) => (
                        <li
                          key={item.productId}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[var(--color-ink)] truncate">
                              {item.productName}
                            </p>
                            <p className="font-mono num text-[var(--color-muted)]">
                              {formatRupiah(item.harga * item.qty)}
                            </p>
                          </div>

                          <div className="inline-flex items-center gap-1 rounded-[7px] fx-inner-well px-1 py-0.5 shrink-0">
                            <button
                              type="button"
                              aria-label={`Kurangi ${item.productName}`}
                              onClick={() => addWaBagItem(item, -1)}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] bg-[var(--color-paper-elevated)] text-[var(--color-ink)] cursor-pointer"
                            >
                              <Minus size={11} weight="bold" aria-hidden="true" />
                            </button>
                            <span className="min-w-[20px] text-center font-mono font-bold num text-[var(--color-ink)]">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={`Tambah ${item.productName}`}
                              onClick={() => addWaBagItem(item, 1)}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-[5px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] cursor-pointer"
                            >
                              <Plus size={11} weight="bold" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2 border-t border-[var(--color-rule)] flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] text-[var(--color-muted)]">
                          Estimasi toko
                        </span>
                        <span className="font-mono text-xs font-extrabold num text-[var(--color-ink)]">
                          {formatRupiah(group.estimatedTotal)}
                        </span>
                      </div>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--sm min-h-[36px] px-3 rounded-[8px] fx-bevel-cobalt text-xs font-bold no-underline"
                      >
                        <WhatsappLogo size={15} weight="fill" aria-hidden="true" />
                        <span>Kirim ke WA</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer Total */}
            <div className="px-4 py-2.5 border-t border-[var(--color-rule)] bg-[var(--color-paper-elevated)] flex items-center justify-between text-xs">
              <span className="text-[var(--color-muted)] font-medium">Total referensi ({groups.length} gerai)</span>
              <span className="font-mono font-extrabold num text-[var(--color-ink)]">
                {formatRupiah(grandTotal)}
              </span>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="btn min-h-[46px] px-4 rounded-[10px] fx-bevel-cobalt hover:-translate-y-0.5 active:translate-y-0.5 transition-transform motion-reduce:transition-none text-xs sm:text-sm font-bold cursor-pointer"
      >
        <ClipboardText size={17} weight="fill" aria-hidden="true" />
        <span>Catatan WA</span>
        <span className="px-2 py-0.5 rounded-[6px] bg-[var(--brutal-citron)] text-[var(--brutal-citron-ink)] font-mono num font-extrabold">
          {totalItems}
        </span>
        <span className="hidden sm:inline font-mono num">
          / {formatRupiah(grandTotal)}
        </span>
      </button>
    </div>
  );
}
