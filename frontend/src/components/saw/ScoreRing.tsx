"use client";

import * as React from "react";
import { animate, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

export function ScoreRing({
  percent,
  highlight = false,
  size = 54,
}: {
  percent: number;
  highlight?: boolean;
  size?: number;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const [displayPct, setDisplayPct] = React.useState(clamped);
  const prevRef = React.useRef(clamped);

  React.useEffect(() => {
    const from = prevRef.current;
    prevRef.current = clamped;
    if (prefersReduced || from === clamped) {
      setDisplayPct(clamped);
      return;
    }
    const controls = animate(from, clamped, {
      duration: 0.48,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayPct(Math.round(latest)),
    });
    return () => controls.stop();
  }, [clamped, prefersReduced]);

  const stroke = size >= 72 ? 6 : size <= 46 ? 4 : 4.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Tingkat kecocokan ${clamped} persen`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-paper-2)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={highlight ? "var(--color-accent)" : "var(--color-ink-2)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-300 ease-out"
        />
      </svg>
      <span
        className={cn(
          "absolute font-mono font-bold num",
          size >= 72 ? "text-base" : "text-xs",
          highlight ? "text-[var(--color-accent)]" : "text-[var(--color-ink)]"
        )}
      >
        {displayPct}%
      </span>
    </div>
  );
}
