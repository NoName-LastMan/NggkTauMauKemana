"use client";

import * as React from "react";
import { X } from "@phosphor-icons/react";

interface DialogModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "md" | "lg" | "xl";
  children: React.ReactNode;
}

export function DialogModal({
  open,
  onClose,
  title,
  description,
  size = "md",
  children,
}: DialogModalProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      previousFocusRef.current?.focus();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-size={size}
      className="plp-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          onClose();
        }
      }}
    >
      <div className="p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-rule)] pb-4">
          <div className="space-y-1">
            <h2 id={titleId} className="title-1 text-[var(--color-ink)]">
              {title}
            </h2>
            {description ? (
              <p className="body-6 text-[var(--color-ink-2)]">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="btn btn--quiet btn--sm hit-target min-w-[36px] px-2"
          >
            <X size={20} weight="regular" aria-hidden="true" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </dialog>
  );
}

