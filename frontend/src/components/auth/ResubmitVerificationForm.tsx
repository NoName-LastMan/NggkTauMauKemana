"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (nama.trim().length < 3 || kontak.trim().length < 9) {
      setError("Isi nama usaha/studio (minimal 3 huruf) dan nomor WhatsApp aktif (minimal 9 digit).");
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
    <form
      onSubmit={handleSubmit}
      className="pt-4 border-t border-[var(--color-rule)] space-y-4"
    >
      <div className="space-y-1">
        <h2 className="title-2 text-[var(--color-ink)]">Perbaiki Profil &amp; Ajukan Ulang</h2>
        <p className="caption-2">
          Sesuaikan data sesuai catatan kurator di atas agar akun dapat ditinjau ulang.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-[8px] border border-[var(--color-error)] bg-[var(--color-error-subtle)] text-[var(--color-error)] body-6 flex items-center gap-2"
        >
          <WarningCircle size={18} weight="regular" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="p-3 rounded-[8px] border border-[var(--color-accent)] bg-[var(--color-accent-subtle)] text-[var(--color-ink)] body-6 flex items-center gap-2"
        >
          <CheckCircle
            size={18}
            weight="fill"
            aria-hidden="true"
            className="text-[var(--color-accent)]"
          />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field
          id="resubmit-nama"
          label={peran === "UMKM" ? "Nama usaha UMKM" : "Nama studio kreator"}
          required
        >
          {(props) => (
            <input
              {...props}
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="input-field"
            />
          )}
        </Field>
        <Field id="resubmit-kontak" label="Nomor WhatsApp aktif" required>
          {(props) => (
            <input
              {...props}
              type="tel"
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              className="input-field"
            />
          )}
        </Field>
      </div>

      <Field
        id="resubmit-desc"
        label={peran === "UMKM" ? "Deskripsi usaha" : "Bio & keahlian studio"}
        required
      >
        {(props) => (
          <textarea
            {...props}
            rows={3}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="input-field py-2.5 min-h-[84px]"
          />
        )}
      </Field>

      <div className="flex justify-end">
        <Button type="submit" variant="primary" loading={saving}>
          {saving ? "Mengirim..." : "Simpan Perbaikan & Ajukan Verifikasi Ulang"}
        </Button>
      </div>
    </form>
  );
}

