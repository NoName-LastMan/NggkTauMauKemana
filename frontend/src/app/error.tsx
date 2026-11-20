"use client";

import * as React from "react";
import Link from "next/link";
import { WarningCircle, ArrowClockwise } from "@phosphor-icons/react";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";

export default function GlobalSegmentError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String((error as { digest?: unknown }).digest ?? "")
      : "";

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-paper)]">
      <header className="border-b border-[var(--color-rule)] py-4">
        <div className="container-page flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-[var(--color-ink)] no-underline font-semibold"
          >
            <BrandMark size={30} />
            <span className="title-3 text-[var(--color-ink)]">Pasar Lokal Pintar</span>
          </Link>
        </div>
      </header>

      <main id="main" className="flex-1 flex items-center py-20">
        <div className="container-page max-w-xl space-y-5">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-error-subtle)] text-[var(--color-error)]">
            <WarningCircle size={24} weight="regular" aria-hidden="true" />
          </span>
          <h1 className="heading-3 text-[var(--color-ink)]">
            Terjadi kendala sementara saat memuat halaman
          </h1>
          <p className="body-3 text-[var(--color-ink-2)]">
            Layanan API atau koneksi jaringan sedang tidak stabil. Silakan muat ulang bagian ini
            atau kembali ke beranda.
          </p>
          {digest ? (
            <p className="caption-4 font-mono text-[var(--color-muted)]">
              Kode referensi: {digest}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="button" variant="primary" onClick={() => retry()}>
              <ArrowClockwise size={17} weight="regular" aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </Button>
            <Link href="/" className="btn btn--secondary">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

