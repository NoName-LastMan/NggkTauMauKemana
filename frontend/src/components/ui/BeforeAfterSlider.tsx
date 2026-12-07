"use client";

import * as React from "react";
import Image from "next/image";
import { animate, useInView, useReducedMotion } from "motion/react";
import { ArrowsHorizontal } from "@phosphor-icons/react";

interface BeforeAfterSliderProps {
  beforeSrc: string;
  beforeAlt: string;
  beforeLabel: string;
  afterSrc: string;
  afterAlt: string;
  afterLabel: string;
  title: string;
  caption?: string;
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
  const [userTouched, setUserTouched] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.55 });
  const prefersReduced = Boolean(useReducedMotion());
  const inputId = React.useId();

  // Subtle one-time handle introduction nudge when entering view
  React.useEffect(() => {
    if (!inView || prefersReduced || userTouched) return;
    const controls = animate(0, 1, {
      duration: 0.85,
      ease: "easeInOut",
      onUpdate: (t) => {
        const wave = Math.sin(t * Math.PI * 2) * 5;
        setPosition(Math.round(48 + wave));
      },
    });
    return () => controls.stop();
  }, [inView, prefersReduced, userTouched]);

  return (
    <div ref={containerRef} className="surface-card overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] bg-[var(--color-paper-2)] select-none overflow-hidden">
        {/* After layer (full canvas) */}
        <Image
          src={afterSrc}
          alt={afterAlt}
          fill
          sizes="(min-width: 1024px) 52vw, 100vw"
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
            sizes="(min-width: 1024px) 52vw, 100vw"
            className="object-cover grayscale-[30%] contrast-[0.95]"
          />
        </div>

        {/* Corner Badges */}
        <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-ink)] text-[var(--color-on-navy)] caption-4 font-semibold">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--color-success)] text-[var(--color-accent-ink)] caption-4 font-semibold">
          {afterLabel}
        </span>

        {/* Divider Rail & Handle (100% GPU translateX — no layout `left` shift) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div
            style={{ transform: `translateX(${position - 50}%)` }}
            className="relative w-full h-full flex flex-col items-center justify-center will-change-transform"
          >
            <div className="w-[2px] h-full bg-[var(--color-paper-elevated)] shadow-[var(--shadow-card)]" />
            <span className="absolute inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--color-accent)] bg-[var(--color-paper-elevated)] text-[var(--color-accent)] shadow-[var(--shadow-elevated)]">
              <ArrowsHorizontal size={18} weight="bold" />
            </span>
          </div>
        </div>

        {/* Native accessible range overlay for keyboard & touch dragging */}
        <label htmlFor={inputId} className="visually-hidden">
          Geser perbandingan sebelum dan sesudah untuk {title}
        </label>
        <input
          id={inputId}
          type="range"
          min={10}
          max={90}
          value={position}
          onChange={(e) => {
            setUserTouched(true);
            setPosition(Number(e.target.value));
          }}
          aria-valuetext={`${position}% tampilan sebelum`}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>

      <div className="px-5 py-3.5 border-t border-[var(--color-rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[var(--color-paper-elevated)]">
        <p className="body-4 text-[var(--color-ink)]">{title}</p>
        {caption && <p className="caption-4 text-[var(--color-muted)]">{caption}</p>}
      </div>
    </div>
  );
}
