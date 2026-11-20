"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowsHorizontal } from "@phosphor-icons/react";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  beforeAlt: string;
  beforeLabel: string;
  afterSrc: string;
  afterAlt: string;
  afterLabel: string;
  title: string;
  caption: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  beforeAlt,
  beforeLabel,
  afterSrc,
  afterAlt,
  afterLabel,
  title,
  caption,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = React.useState(48);
  const inputId = React.useId();

  return (
    <figure className="surface-elevated overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] bg-[var(--color-paper-2)] select-none overflow-hidden">
        {/* After layer (full canvas) */}
        <Image
          src={afterSrc}
          alt={afterAlt}
          fill
          sizes="(min-width: 1024px) 48vw, 100vw"
          className="object-cover"
        />

        {/* Before layer (clipped via GPU clip-path) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={beforeSrc}
            alt={beforeAlt}
            fill
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="object-cover grayscale-[35%] contrast-[0.94]"
          />
        </div>

        {/* Corner Badges */}
        <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-ink)] text-[var(--color-paper)] caption-4">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] caption-4">
          {afterLabel}
        </span>

        {/* Divider Rail & Handle */}
        <div
          aria-hidden="true"
          style={{ left: `${position}%` }}
          className="pointer-events-none absolute top-0 bottom-0 -translate-x-1/2 flex flex-col items-center justify-center"
        >
          <div className="w-[2px] h-full bg-[var(--surface-elevated)] shadow-[var(--shadow-card)]" />
          <span className="absolute inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--color-accent)] bg-[var(--surface-elevated)] text-[var(--color-accent)] shadow-[var(--shadow-elevated)]">
            <ArrowsHorizontal size={18} weight="bold" />
          </span>
        </div>

        {/* Native accessible range overlay for keyboard & touch dragging */}
        <label htmlFor={inputId} className="sr-only">
          Geser perbandingan sebelum dan sesudah untuk {title}
        </label>
        <input
          id={inputId}
          type="range"
          min={10}
          max={90}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-valuetext={`${position}% tampilan sebelum`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>

      <figcaption className="p-4 border-t border-[var(--color-rule)] space-y-1">
        <p className="body-4 text-[var(--color-ink)]">{title}</p>
        <p className="caption-2">{caption}</p>
      </figcaption>
    </figure>
  );
}

