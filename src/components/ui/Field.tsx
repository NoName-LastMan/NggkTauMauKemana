"use client";

import * as React from "react";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  successText?: string;
  className?: string;
  children: (inputProps: {
    id: string;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
    "aria-required"?: true;
  }) => React.ReactNode;
}

export function Field({
  id,
  label,
  required,
  helperText,
  error,
  successText,
  className,
  children,
}: FieldProps) {
  const helpId = `${id}-help`;
  const hasMessage = Boolean(error || successText || helperText);

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={id} className="body-5 text-[var(--color-ink)]">
        {label}
        {required && (
          <span className="ml-1 text-[var(--color-muted)] font-normal">
            (Wajib)
          </span>
        )}
      </label>

      <div className="relative">
        {children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": hasMessage ? helpId : undefined,
          "aria-required": required || undefined,
        })}
      </div>

      <div
        id={helpId}
        aria-live="polite"
        className="min-h-[1.4em] flex items-center gap-1.5 text-[var(--text-xs)] leading-snug"
      >
        {error ? (
          <span className="inline-flex items-center gap-1 text-[var(--color-error)] font-medium">
            <WarningCircle size={15} weight="regular" aria-hidden="true" className="shrink-0" />
            <span>{error}</span>
          </span>
        ) : successText ? (
          <span className="inline-flex items-center gap-1 text-[var(--color-success)] font-medium">
            <CheckCircle size={15} weight="regular" aria-hidden="true" className="shrink-0" />
            <span>{successText}</span>
          </span>
        ) : helperText ? (
          <span className="text-[var(--color-muted)]">{helperText}</span>
        ) : null}
      </div>
    </div>
  );
}

