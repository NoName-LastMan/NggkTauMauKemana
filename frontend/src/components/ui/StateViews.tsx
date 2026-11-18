import * as React from "react";
import { Tray, WarningOctagon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/cn";

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-4 flex flex-col gap-3 animate-pulse",
        className
      )}
    >
      <div className="aspect-[4/3] w-full rounded-[8px] bg-[var(--color-paper-3)]" />
      <div className="h-5 w-3/4 rounded bg-[var(--color-paper-3)]" />
      <div className="h-4 w-1/2 rounded bg-[var(--color-paper-3)]" />
      <div className="h-9 w-full rounded-[var(--radius-input)] bg-[var(--color-paper-3)] mt-1" />
    </div>
  );
}

export function SkeletonRows({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="flex flex-col divide-y divide-[var(--color-rule)]">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="py-4 flex items-center justify-between gap-4 animate-pulse">
          <div className="flex-1 space-y-2">
            <div className="h-5 w-1/3 rounded bg-[var(--color-paper-3)]" />
            <div className="h-4 w-2/3 rounded bg-[var(--color-paper-3)]" />
          </div>
          <div className="h-8 w-24 rounded bg-[var(--color-paper-3)]" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] p-8 text-center flex flex-col items-center gap-3",
        className
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-rule)] bg-[var(--color-paper)] text-[var(--color-ink-2)]">
        <Tray size={22} weight="regular" aria-hidden="true" />
      </div>
      <div className="space-y-1 max-w-md">
        <h3 className="title-2 text-[var(--color-ink)]">{title}</h3>
        <p className="body-6 text-[var(--color-ink-2)]">{description}</p>
      </div>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = "Data belum dapat dimuat",
  description,
  action,
  className,
}: {
  title?: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-[var(--radius-card)] border border-[var(--color-error)] bg-[var(--color-error-subtle)] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <WarningOctagon
          size={24}
          weight="regular"
          aria-hidden="true"
          className="text-[var(--color-error)] shrink-0 mt-0.5"
        />
        <div className="space-y-1">
          <h3 className="title-3 text-[var(--color-ink)]">{title}</h3>
          <p className="body-6 text-[var(--color-ink-2)]">{description}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

