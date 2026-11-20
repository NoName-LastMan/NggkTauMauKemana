"use client";

import * as React from "react";
import Image from "next/image";
import { UploadSimple, WarningCircle } from "@phosphor-icons/react";
import { uploadCompressedImage } from "@/lib/image-upload";

interface PresetOption {
  label: string;
  value: string;
}

interface ImageUploadInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  presets: PresetOption[];
}

export function ImageUploadInput({
  id,
  label,
  value,
  onChange,
  presets,
}: ImageUploadInputProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadNote, setUploadNote] = React.useState<string | null>(null);
  const [uploadErr, setUploadErr] = React.useState<string | null>(null);

  const isCustomUpload = value.startsWith("/uploads/");

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr(null);
    setUploadNote(null);
    setUploading(true);
    try {
      const result = await uploadCompressedImage(file);
      onChange(result.url);
      setUploadNote(`Terunggah (${Math.max(1, Math.round(result.size / 1024))} KB)`);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="body-5 text-[var(--color-ink)] block">
        {label}
      </label>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative h-11 w-14 shrink-0 rounded-[6px] overflow-hidden border border-[var(--color-rule)] bg-[var(--color-paper-2)]">
          <Image
            src={value || presets[0]?.value || "/images/hero-umkm-kopi.jpg"}
            alt={`Pratinjau ${label}`}
            fill
            sizes="56px"
            className="object-cover"
          />
        </div>

        <select
          id={id}
          value={isCustomUpload ? "__custom__" : value}
          onChange={(e) => {
            if (e.target.value !== "__custom__") {
              setUploadNote(null);
              setUploadErr(null);
              onChange(e.target.value);
            }
          }}
          className="input-field flex-1 min-w-[160px]"
        >
          {isCustomUpload && (
            <option value="__custom__">Foto unggahan perangkat Anda</option>
          )}
          {presets.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelect}
          className="sr-only"
          aria-label={`Unggah berkas gambar untuk ${label}`}
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="btn btn--secondary btn--sm shrink-0"
        >
          <UploadSimple size={15} weight="regular" aria-hidden="true" />
          <span>{uploading ? "Mengompresi..." : "Unggah Foto"}</span>
        </button>
      </div>

      {uploadNote && (
        <p role="status" className="caption-4 text-[var(--color-accent)]">
          {uploadNote} (dikompresi otomatis)
        </p>
      )}
      {uploadErr && (
        <p role="alert" className="caption-4 text-[var(--color-error)] flex items-center gap-1">
          <WarningCircle size={14} weight="regular" aria-hidden="true" />
          <span>{uploadErr}</span>
        </p>
      )}
    </div>
  );
}

