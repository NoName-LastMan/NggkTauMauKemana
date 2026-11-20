"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface TactileSliderProps {
  id: string;
  label: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step?: number;
  readout: string;
  helperText?: string;
  onChange: (value: number) => void;
  className?: string;
}

export function TactileSlider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  readout,
  helperText,
  onChange,
  className,
}: TactileSliderProps) {
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="body-4 text-[var(--color-ink)]">
          {label}
        </label>
        <span className="inline-flex items-center px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--color-accent-subtle)] font-mono text-[var(--text-xs)] font-semibold text-[var(--color-accent)] num">
          {readout}
        </span>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--slider-pct": `${pct}%` } as React.CSSProperties}
        className="tactile-range"
      />

      {helperText ? <p className="caption-4">{helperText}</p> : null}
    </div>
  );
}

