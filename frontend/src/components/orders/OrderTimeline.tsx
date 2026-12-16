"use client";

import * as React from "react";
import { CheckCircle, Circle, Clock, XCircle } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

interface OrderTimelineProps {
  status: string;
  tipe?: string;
  compact?: boolean;
}

export function OrderTimeline({ status, tipe = "BRIEF", compact = false }: OrderTimelineProps) {
  const normalized = status.toUpperCase();
  const isCancelled = normalized === "BATAL";
  const isDone = normalized === "SELESAI";
  const isWorking = normalized === "DIKERJAKAN";

  const currentStage = isDone ? 3 : isWorking ? 2 : 1;

  const steps = [
    {
      num: 1,
      label:
        tipe === "PAKET_LANGSUNG"
          ? "Pesanan Dikirim"
          : normalized === "MENINJAU"
            ? "Menunggu Pelamar"
            : "Kreator Dipilih",
    },
    {
      num: 2,
      label: "Dikerjakan Kreator",
    },
    {
      num: 3,
      label: isCancelled ? "Dibatalkan" : "Selesai & Diulas",
    },
  ];

  return (
    <ol
      aria-label="Tahapan progres pesanan"
      className={cn(
        "grid grid-cols-3 gap-2 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper-2)]/70",
        compact ? "p-2.5" : "p-3"
      )}
    >
      {steps.map((step) => {
        const completed = !isCancelled && (step.num < currentStage || isDone);
        const active = !isCancelled && !isDone && step.num === currentStage;
        const cancelledEnd = isCancelled && step.num === 3;

        return (
          <li key={step.num} className="flex items-center gap-2 min-w-0">
            <span
              aria-hidden="true"
              className={cn(
                "shrink-0 inline-flex items-center justify-center",
                completed && "text-[var(--color-success)]",
                active && "text-[var(--color-accent)]",
                cancelledEnd && "text-[var(--color-error)]",
                !completed && !active && !cancelledEnd && "text-[var(--color-muted)]"
              )}
            >
              {cancelledEnd ? (
                <XCircle size={16} weight="fill" />
              ) : completed ? (
                <CheckCircle size={16} weight="fill" />
              ) : active ? (
                <Clock size={16} weight="fill" />
              ) : (
                <Circle size={16} weight="regular" />
              )}
            </span>
            <span
              className={cn(
                "text-[11.5px] leading-tight truncate",
                completed || active
                  ? "font-semibold text-[var(--color-ink)]"
                  : cancelledEnd
                    ? "font-semibold text-[var(--color-error)]"
                    : "text-[var(--color-muted)]"
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
