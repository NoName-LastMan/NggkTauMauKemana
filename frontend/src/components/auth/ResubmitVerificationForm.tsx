"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  FileText,
  Palette,
  Storefront,
  WarningCircle,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { HaloSubmitButton } from "@/components/ui/MotionPrimitives";
import { clientApiFetch } from "@/lib/client-api";

interface ResubmitVerificationFormProps {
  peran: "UMKM" | "KREATOR";
  initialNama: string;
  initialDeskripsi: string;
  initialKontak: string;
}

export function ResubmitVerificationForm({
  peran,
  initialNama,
  initialDeskripsi,
  initialKontak,
}: ResubmitVerificationFormProps) {
  const router = useRouter();
  const [nama, setNama] = React.useState(initialNama);
  const [deskripsi, setDeskripsi] = React.useState(initialDeskripsi);
  const [kontak, setKontak] = React.useState(initialKontak);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const RoleIcon = peran === "UMKM" ? Storefront : Palette;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (nama.trim().length < 3 || kontak.trim().length < 9) {
      setError(
        "Isi nama usaha atau studio (minimal 3 huruf) dan nomor WhatsApp aktif (minimal 9 digit)."
      );
      return;
    }

    setSaving(true);
    try {
      await clientApiFetch(
        "/api/auth/ajukan-ulang",
        {
          method: "POST",
          body: JSON.stringify({
            namaUsahaAtauStudio: nama,
            deskripsi,
            kontak,
          }),
        },
        "Gagal mengirim ulang pengajuan verifikasi."
      );
      setSuccess("Perbaikan profil berhasil dikirim kembali ke antrean kurator.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghubungi server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <h3 className="title-2 text-[var(--color-ink)]">
          Perbaiki Profil dan Ajukan Verifikasi Ulang
        </h3>
        <p className="caption-2">
          Sesuaikan informasi berikut berdasarkan catatan kurator agar profil segera ditinjau
          kembali.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="p-3.5 rounded-[16px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)] text-sm flex items-start gap-2.5"
        >
          <WarningCircle size={18} weight="fill" aria-hidden="true" className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      {success ? (
        <div
          role="status"
          className="p-3.5 rounded-[16px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-ink)] text-sm flex items-start gap-2.5"
        >
          <CheckCircle
            size={18}
            weight="fill"
            aria-hidden="true"
            className="text-[var(--color-accent)] shrink-0 mt-0.5"
          />
          <span>{success}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="halo-field group flex items-center gap-3 px-3.5 py-2.5">
          <span className="halo-field-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]">
            <RoleIcon size={19} weight="duotone" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <label
              htmlFor="resubmit-nama"
              className="block text-xs font-semibold text-[var(--color-muted)]"
            >
              {peran === "UMKM" ? "Nama Usaha UMKM" : "Nama Studio Kreator"}
            </label>
            <input
              id="resubmit-nama"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full bg-transparent pt-0.5 text-[15px] font-medium text-[var(--color-ink)] focus:outline-none"
            />
          </div>
        </div>

        <div className="halo-field group flex items-center gap-3 px-3.5 py-2.5">
          <span className="halo-field-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]">
            <WhatsappLogo size={19} weight="duotone" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <label
              htmlFor="resubmit-kontak"
              className="block text-xs font-semibold text-[var(--color-muted)]"
            >
              Nomor WhatsApp Aktif
            </label>
            <input
              id="resubmit-kontak"
              type="tel"
              required
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              className="w-full bg-transparent pt-0.5 text-[15px] font-medium text-[var(--color-ink)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="halo-field group flex items-start gap-3 px-3.5 py-3">
        <span className="halo-field-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]">
          <FileText size={19} weight="duotone" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <label
            htmlFor="resubmit-desc"
            className="block text-xs font-semibold text-[var(--color-muted)]"
          >
            {peran === "UMKM" ? "Deskripsi Usaha dan Produk Utama" : "Bio dan Keahlian Studio"}
          </label>
          <textarea
            id="resubmit-desc"
            required
            rows={3}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="w-full bg-transparent pt-1 text-sm font-medium text-[var(--color-ink)] focus:outline-none resize-y min-h-[76px]"
          />
        </div>
      </div>

      <HaloSubmitButton
        loading={saving}
        idleLabel="Kirim Ulang ke Antrean Kurator"
        busyLabel="Mengirim perbaikan..."
        className="sm:w-auto sm:gap-5"
      />
    </form>
  );
}
