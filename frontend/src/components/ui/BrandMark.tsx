import * as React from "react";
import { cn } from "@/lib/cn";

export function BrandMark({
  size = 32,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-[9px] bg-[var(--color-accent)] text-[var(--color-accent-ink)] shrink-0 shadow-[var(--shadow-btn-primary)]",
        className
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Minimal Nusantara woven canopy + pandan leaf craft monogram */}
        <path
          d="M3.5 9.5L5.8 4.5H18.2L20.5 9.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M3.5 9.5C3.5 11.15 4.85 12.5 6.5 12.5C8.15 12.5 9.5 11.15 9.5 9.5C9.5 11.15 10.85 12.5 12.5 12.5C14.15 12.5 15.5 11.15 15.5 9.5C15.5 11.15 16.85 12.5 18.5 12.5C19.6 12.5 20.5 11.15 20.5 9.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5.5 12.5V19.5H18.5V12.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 19.5V15.5M12 15.5C12 14.4 12.9 13.5 14 13.5C14 14.6 13.1 15.5 12 15.5ZM12 16.5C12 15.4 11.1 14.5 10 14.5C10 15.6 10.9 16.5 12 16.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

