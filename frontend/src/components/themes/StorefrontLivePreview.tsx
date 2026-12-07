"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle, Palette, QrCode, ShoppingBag } from "@phosphor-icons/react";
import type { StorefrontThemeSpec } from "@/lib/storefront-themes";
import { formatRupiah } from "@/lib/validators";
import { cn } from "@/lib/cn";

export interface StorefrontLivePreviewProps {
  theme: StorefrontThemeSpec;
  storeName: string;
  storeSlug: string;
  description: string;
  openHours: string;
  coverImage: string;
  sampleProduct: {
    nama: string;
    harga: number;
    foto: string;
  };
  footerActions?: React.ReactNode;
  className?: string;
}

export function StorefrontLivePreview({
  theme,
  storeName,
  storeSlug,
  description,
  openHours,
  coverImage,
  sampleProduct,
  footerActions,
  className,
}: StorefrontLivePreviewProps) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <motion.div
      layout={!prefersReduced}
      transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: theme.vars["--store-bg"],
        borderColor: theme.vars["--store-rule"],
        color: theme.vars["--store-ink"],
      }}
      className={cn(
        "border p-4 sm:p-5 space-y-3.5 overflow-hidden",
        theme.isBrutalist ? "rounded-[12px] brutalist-card border-[1.5px]" : "rounded-[16px]",
        className
      )}
    >
      {/* Top Preview Registration Strip */}
      <div
        style={{ borderColor: theme.vars["--store-rule"] }}
        className="flex items-center justify-between gap-2 pb-2.5 border-b text-[11px] font-bold"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Palette size={13} weight="bold" aria-hidden="true" className="shrink-0" />
          <span className="truncate">Pratinjau: {theme.name}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            style={{ color: theme.vars["--store-muted"] }}
            className="font-mono truncate max-w-[140px] sm:max-w-none"
          >
            /etalase/{storeSlug}
          </span>
          {theme.isBrutalist && <span className="brutalist-corner-plus" aria-hidden="true" />}
        </div>
      </div>

      {/* Morphing Header Layout Preview */}
      {theme.headerLayout === "brutalist-grid" ? (
        <div
          style={{
            background: theme.vars["--store-hero-grad"],
            borderColor: theme.vars["--store-rule"],
          }}
          className="rounded-[10px] border-[1.5px] overflow-hidden"
        >
          <div
            style={{
              borderColor: theme.vars["--store-rule"],
              backgroundColor: theme.vars["--store-surface-2"],
            }}
            className="px-3 py-1.5 border-b flex items-center justify-between text-[10px] font-bold"
          >
            <span>01 / ETALASE TERVERIFIKASI</span>
            <span
              style={{
                backgroundColor: theme.vars["--store-accent"],
                color: theme.vars["--store-accent-ink"],
              }}
              className="px-2 py-0.5 rounded-[5px]"
            >
              {theme.badge}
            </span>
          </div>
          <div className="p-3.5 grid grid-cols-12 gap-3 items-center">
            <div className="col-span-7 space-y-1.5">
              <p className="text-sm sm:text-base font-extrabold leading-tight truncate">
                {storeName}
              </p>
              <p
                style={{ color: theme.vars["--store-muted"] }}
                className="text-xs line-clamp-2"
              >
                {description}
              </p>
            </div>
            <div
              style={{ borderColor: theme.vars["--store-rule"] }}
              className="col-span-5 relative aspect-[4/3] rounded-[6px] overflow-hidden border-[1.5px]"
            >
              <Image
                src={coverImage}
                alt={`Sampul ${storeName}`}
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      ) : theme.headerLayout === "split-warm" ? (
        <div
          style={{
            background: theme.vars["--store-hero-grad"],
            borderColor: theme.vars["--store-rule"],
            color: theme.vars["--store-ink"],
          }}
          className="rounded-xl border p-3.5 grid grid-cols-12 gap-3 items-center"
        >
          <div className="col-span-7 space-y-1">
            <span
              style={{
                backgroundColor: theme.vars["--store-surface"],
                color: theme.vars["--store-accent"],
                borderColor: theme.vars["--store-rule"],
              }}
              className="inline-block px-2 py-0.5 rounded-[6px] border text-[11px] font-bold"
            >
              {theme.badge}
            </span>
            <p className="text-sm sm:text-base font-extrabold leading-tight truncate">
              {storeName}
            </p>
            <p style={{ color: theme.vars["--store-muted"] }} className="text-xs truncate">
              {openHours}
            </p>
          </div>
          <div
            style={{ borderColor: theme.vars["--store-rule"] }}
            className="col-span-5 relative aspect-[4/3] rounded-lg overflow-hidden border"
          >
            <Image
              src={coverImage}
              alt={`Sampul ${storeName}`}
              fill
              sizes="160px"
              className="object-cover"
            />
          </div>
        </div>
      ) : theme.headerLayout === "centered-gallery" ? (
        <div
          style={{
            background: theme.vars["--store-hero-grad"],
            borderColor: theme.vars["--store-rule"],
            color: theme.vars["--store-ink"],
          }}
          className="rounded-xl border p-4 text-center space-y-2"
        >
          <span
            style={{
              backgroundColor: theme.vars["--store-surface-2"],
              color: theme.vars["--store-accent"],
            }}
            className="inline-block px-2.5 py-0.5 rounded-[6px] text-[11px] font-bold"
          >
            {theme.badge}
          </span>
          <p className="text-base font-extrabold leading-tight truncate">{storeName}</p>
          <p style={{ color: theme.vars["--store-muted"] }} className="text-xs line-clamp-1">
            {description}
          </p>
        </div>
      ) : (
        <div
          style={{ background: theme.vars["--store-hero-grad"] }}
          className="rounded-xl p-4 text-[var(--color-on-navy)] space-y-1.5"
        >
          <span className="fx-glass-sheen inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[6px] text-xs font-bold">
            <CheckCircle size={12} weight="fill" aria-hidden="true" />
            <span>{theme.badge}</span>
          </span>
          <p className="text-base font-extrabold leading-tight truncate text-[var(--color-accent-ink)]">
            {storeName}
          </p>
          <p className="text-xs text-[var(--color-on-navy-muted)] line-clamp-1">{description}</p>
        </div>
      )}

      {/* Sample Menu Item Row */}
      <div
        style={{
          backgroundColor: theme.vars["--store-surface"],
          borderColor: theme.vars["--store-rule"],
        }}
        className={cn(
          "border p-3 flex items-center justify-between gap-3",
          theme.isBrutalist ? "rounded-[8px] border-[1.5px]" : "rounded-xl"
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            style={{ borderColor: theme.vars["--store-rule"] }}
            className="relative h-12 w-12 rounded-lg overflow-hidden border shrink-0"
          >
            <Image
              src={sampleProduct.foto || coverImage}
              alt={sampleProduct.nama}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold truncate">{sampleProduct.nama}</p>
            <p
              style={{ color: theme.vars["--store-muted"] }}
              className="text-xs font-mono font-semibold num"
            >
              {formatRupiah(sampleProduct.harga)}
            </p>
          </div>
        </div>
        <span
          style={{
            backgroundColor: theme.vars["--store-accent"],
            color: theme.vars["--store-accent-ink"],
          }}
          className={cn(
            "inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold shrink-0",
            theme.isBrutalist ? "rounded-[6px]" : "rounded-lg"
          )}
        >
          <ShoppingBag size={12} weight="bold" aria-hidden="true" />
          <span>+ Catat WA</span>
        </span>
      </div>

      {/* Storefront Trust Badges + Optional Footer Actions */}
      <div
        style={{
          backgroundColor: theme.vars["--store-surface-2"],
          borderColor: theme.vars["--store-rule"],
          color: theme.vars["--store-muted"],
        }}
        className="rounded-[8px] border px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-semibold"
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          <QrCode size={14} weight="bold" aria-hidden="true" />
          <span>Poster QR Kasir A5 siap cetak otomatis</span>
        </span>
        <span className="font-bold num shrink-0">0% komisi</span>
      </div>

      {footerActions ? <div className="pt-1">{footerActions}</div> : null}
    </motion.div>
  );
}
