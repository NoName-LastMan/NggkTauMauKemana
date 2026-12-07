"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Clock, TrendUp } from "@phosphor-icons/react";
import { useWibNow } from "@/lib/use-wib-clock";
import { cn } from "@/lib/cn";

/**
 * Interactive Bento Card with zero-rerender pointer spotlight rim
 */
export function BentoCard({
  children,
  className,
  as: Tag = "div",
  ...rest
}: React.HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "article";
}) {
  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--spot-x", `${Math.round(e.clientX - rect.left)}px`);
    e.currentTarget.style.setProperty("--spot-y", `${Math.round(e.clientY - rect.top)}px`);
  }

  return (
    <Tag
      onPointerMove={handlePointerMove}
      className={cn("bento-card", className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * Nexora + Alex OS Inspired Workspace Greeting Banner with Architectural Grid & Live WIB Telemetry
 */
export function WorkspaceGreetingBanner({
  userName,
  headline,
  subtitle,
  quote,
  actionLabel,
  actionHref,
  badgeText,
}: {
  userName: string;
  headline: string;
  subtitle: string;
  quote: string;
  actionLabel?: string;
  actionHref?: string;
  badgeText?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const wibNow = useWibNow();

  const { greeting, clockText } = React.useMemo(() => {
    if (!wibNow) return { greeting: "Selamat datang", clockText: "--:-- WIB" };
    const h = Number(
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        hour12: false,
        timeZone: "Asia/Jakarta",
      }).format(wibNow)
    );
    const hm = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    })
      .format(wibNow)
      .replace(".", ":");

    const greet =
      h >= 4 && h < 11
        ? "Selamat pagi"
        : h >= 11 && h < 15
          ? "Selamat siang"
          : h >= 15 && h < 18
            ? "Selamat sore"
            : "Selamat malam";
    return { greeting: greet, clockText: `${hm} WIB` };
  }, [wibNow]);

  const firstName = userName.split(" ")[0] || userName;

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0.94, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-[20px] bg-attitude-hero p-6 sm:p-7 overflow-hidden border border-[var(--halo-stage-border)] shadow-[var(--shadow-elevated)]"
    >
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-[56ch]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-medium text-[var(--att-pearl)]">
              {greeting}, <strong className="text-[var(--color-accent-ink)]">{firstName}</strong>
            </span>
            {badgeText && (
              <span className="halo-pill-ctrl px-2.5 py-0.5 rounded-full text-xs font-semibold text-[var(--att-rose)]">
                {badgeText}
              </span>
            )}
          </div>
          <h1 className="heading-3 text-[var(--color-accent-ink)]">{headline}</h1>
          <p className="body-6 text-[var(--color-on-navy-muted)]">{subtitle}</p>
          {actionLabel && actionHref && (
            <div className="pt-2">
              <Link
                href={actionHref}
                className="btn btn--sm min-h-[38px] px-4 bg-[var(--att-pearl)] text-[var(--att-midnight)] hover:bg-[var(--color-paper-elevated)] font-bold no-underline"
              >
                <span>{actionLabel}</span>
                <ArrowRight size={14} weight="bold" className="m-arrow" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        {/* Clean Architectural Telemetry & Principle Quote */}
        <div className="hidden xl:flex flex-col items-end gap-2.5 shrink-0 max-w-[30ch] text-right">
          <span className="halo-pill-ctrl inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-xs font-bold text-[var(--att-rose)] num">
            <Clock size={13} weight="bold" aria-hidden="true" />
            <span>{clockText}</span>
          </span>
          <p className="text-xs leading-relaxed text-[var(--color-on-navy-muted)]">
            &ldquo;{quote}&rdquo;
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Helper: Build smooth Catmull-Rom cubic bezier SVG path from numeric points
 */
function buildSmoothSpline(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Nexora-style Bento KPI Card with Tinted Icon, Trend Pill, and Self-Drawing SVG Sparkline
 */
export function SparklineKpiCard({
  label,
  value,
  trendLabel,
  icon,
  series,
  accent = "cobalt",
  href,
}: {
  label: string;
  value: string | number;
  trendLabel: string;
  icon: React.ReactNode;
  series: number[];
  accent?: "cobalt" | "iris" | "emerald" | "rose";
  href?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const gradId = React.useId();

  const palette = {
    cobalt: {
      stroke: "var(--chart-primary)",
      badge: "bg-[var(--color-accent-subtle)] text-[var(--color-accent)]",
    },
    iris: {
      stroke: "var(--chart-secondary)",
      badge: "bg-[var(--color-craft-subtle)] text-[var(--color-craft)]",
    },
    emerald: {
      stroke: "var(--chart-emerald)",
      badge: "bg-[var(--color-success-subtle)] text-[var(--color-success)]",
    },
    rose: {
      stroke: "var(--chart-craft)",
      badge: "bg-[var(--color-craft-subtle)] text-[var(--color-craft)]",
    },
  }[accent];

  const coords = React.useMemo(() => {
    const safe = series.length >= 2 ? series : [2, 4, 3, 6, 5, 8];
    const min = Math.min(...safe);
    const max = Math.max(...safe, min + 1);
    const w = 92;
    const h = 38;
    return safe.map((v, idx) => ({
      x: (idx / (safe.length - 1)) * w,
      y: h - ((v - min) / (max - min)) * (h - 8) - 4,
    }));
  }, [series]);

  const linePath = React.useMemo(() => buildSmoothSpline(coords), [coords]);
  const areaPath = `${linePath} L 92 42 L 0 42 Z`;

  const inner = (
    <BentoCard className="p-5 flex flex-col justify-between gap-3 h-full">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className={cn("inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", palette.badge)}>
          {icon}
        </span>
        <span className="caption-1 text-[var(--color-ink-2)] font-semibold leading-snug">{label}</span>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <p className="heading-3 font-mono num text-[var(--color-ink)] truncate">{value}</p>
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-success)] max-w-full">
            <TrendUp size={13} weight="bold" aria-hidden="true" className="shrink-0" />
            <span className="truncate">{trendLabel}</span>
          </p>
        </div>

        <svg
          width="82"
          height="38"
          viewBox="0 0 92 42"
          fill="none"
          aria-hidden="true"
          className="shrink-0 overflow-visible"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={palette.stroke} stopOpacity="0.32" />
              <stop offset="100%" stopColor={palette.stroke} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
          <motion.path
            d={linePath}
            stroke={palette.stroke}
            strokeWidth="2.4"
            strokeLinecap="round"
            initial={prefersReduced ? false : { pathLength: 0.2 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
      </div>
    </BentoCard>
  );

  if (href) {
    return (
      <Link href={href} className="block no-underline h-full group">
        {inner}
      </Link>
    );
  }
  return inner;
}

export interface SplineChartPoint {
  label: string;
  primary: number;
  secondary: number;
  extra?: string;
}

/**
 * Nexora + Helios Smooth Dual-Spline Area Chart with Interactive Scrubber
 */
export function SmoothSplineAreaChart({
  title,
  subtitle,
  primaryLabel,
  secondaryLabel,
  data,
}: {
  title: string;
  subtitle: string;
  primaryLabel: string;
  secondaryLabel: string;
  data: SplineChartPoint[];
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIdx, setActiveIdx] = React.useState<number>(Math.max(0, data.length - 2));
  const gradPrimary = React.useId();
  const gradSecondary = React.useId();

  const width = 620;
  const height = 210;
  const padX = 24;
  const padTop = 22;
  const padBottom = 32;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.primary, d.secondary)));

  const primaryCoords = data.map((d, i) => ({
    x: padX + (i / Math.max(1, data.length - 1)) * plotW,
    y: padTop + plotH - (d.primary / maxVal) * plotH,
  }));

  const secondaryCoords = data.map((d, i) => ({
    x: padX + (i / Math.max(1, data.length - 1)) * plotW,
    y: padTop + plotH - (d.secondary / maxVal) * plotH,
  }));

  const primaryLine = buildSmoothSpline(primaryCoords);
  const secondaryLine = buildSmoothSpline(secondaryCoords);
  const baseY = padTop + plotH;
  const primaryArea = `${primaryLine} L ${primaryCoords[primaryCoords.length - 1]?.x ?? padX} ${baseY} L ${padX} ${baseY} Z`;
  const secondaryArea = `${secondaryLine} L ${secondaryCoords[secondaryCoords.length - 1]?.x ?? padX} ${baseY} L ${padX} ${baseY} Z`;

  const safeIdx = Math.min(Math.max(0, activeIdx), Math.max(0, data.length - 1));
  const activePoint = data[safeIdx];
  const activeCoord = primaryCoords[safeIdx] || { x: padX, y: padTop };

  return (
    <BentoCard as="section" className="p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="title-1 text-[var(--color-ink)]">{title}</h2>
          <p className="caption-2">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 caption-4">
          <span className="inline-flex items-center gap-1.5 text-[var(--color-ink)] font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--chart-primary)]" aria-hidden="true" />
            <span>{primaryLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--color-ink-2)] font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--chart-secondary)]" aria-hidden="true" />
            <span>{secondaryLabel}</span>
          </span>
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
          role="img"
          aria-label={title}
        >
          <defs>
            <linearGradient id={gradPrimary} x1="0" y1={padTop} x2="0" y2={baseY} gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--att-cobalt)" stopOpacity="0.34" />
              <stop offset="100%" stopColor="var(--att-cobalt)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={gradSecondary} x1="0" y1={padTop} x2="0" y2={baseY} gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--att-iris)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--att-iris)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0, 0.33, 0.66, 1].map((ratio) => {
            const gy = padTop + plotH * ratio;
            return (
              <line
                key={ratio}
                x1={padX}
                y1={gy}
                x2={width - padX}
                y2={gy}
                stroke="var(--color-rule)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          <path d={secondaryArea} fill={`url(#${gradSecondary})`} />
          <path d={primaryArea} fill={`url(#${gradPrimary})`} />

          <motion.path
            d={secondaryLine}
            fill="none"
            stroke="var(--chart-secondary)"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={prefersReduced ? false : { pathLength: 0.15 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d={primaryLine}
            fill="none"
            stroke="var(--chart-primary)"
            strokeWidth="2.8"
            strokeLinecap="round"
            initial={prefersReduced ? false : { pathLength: 0.15 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
          />

          <line
            x1={activeCoord.x}
            y1={padTop}
            x2={activeCoord.x}
            y2={baseY}
            stroke="var(--att-iris)"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />
          <circle
            cx={activeCoord.x}
            cy={activeCoord.y}
            r="6"
            fill="var(--att-cobalt)"
            stroke="var(--att-pearl)"
            strokeWidth="2.5"
          />

          {data.map((d, i) => {
            const cx = primaryCoords[i]?.x ?? padX;
            const colW = plotW / Math.max(1, data.length);
            const selected = i === safeIdx;
            return (
              <g key={d.label}>
                <text
                  x={cx}
                  y={height - 8}
                  textAnchor="middle"
                  fill={selected ? "var(--color-ink)" : "var(--color-muted)"}
                  fontSize="11.5"
                  fontWeight={selected ? "700" : "500"}
                >
                  {d.label}
                </text>
                <rect
                  x={cx - colW / 2}
                  y={0}
                  width={colW}
                  height={height}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIdx(i)}
                  onClick={() => setActiveIdx(i)}
                />
              </g>
            );
          })}
        </svg>

        {activePoint && (
          <div className="mt-2 rounded-xl border border-[var(--color-rule-2)] bg-[var(--color-paper-2)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <span className="body-4 text-[var(--color-ink)]">
              Periode: <strong>{activePoint.label}</strong>
              {activePoint.extra ? ` (${activePoint.extra})` : ""}
            </span>
            <div className="flex items-center gap-4 font-mono text-xs num">
              <span className="text-[var(--chart-primary)] font-bold">
                {primaryLabel}: {activePoint.primary}
              </span>
              <span className="text-[var(--chart-secondary)] font-bold">
                {secondaryLabel}: {activePoint.secondary}
              </span>
            </div>
          </div>
        )}
      </div>
    </BentoCard>
  );
}

/**
 * Circular Metric Ring with Cobalt-Anchored Progress Sweep
 */
export function CircularFocusMeter({
  percent,
  label,
  sublabel,
}: {
  percent: number;
  label: string;
  sublabel: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const gradId = React.useId();
  const r = 46;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = c - (clamped / 100) * c;

  return (
    <div className="flex items-center gap-4">
      <svg
        width="112"
        height="112"
        viewBox="0 0 112 112"
        role="img"
        aria-label={`${label}: ${clamped}%`}
        className="shrink-0"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="112" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--att-iris)" />
            <stop offset="50%" stopColor="var(--att-cobalt)" />
            <stop offset="100%" stopColor="var(--att-ultra)" />
          </linearGradient>
        </defs>
        <circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke="var(--color-paper-3)"
          strokeWidth="10"
        />
        <motion.circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={prefersReduced ? false : { strokeDashoffset: c * 0.88 }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: prefersReduced ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
          transform="rotate(-90 56 56)"
        />
        <text
          x="56"
          y="55"
          textAnchor="middle"
          fill="var(--color-ink)"
          fontSize="21"
          fontWeight="800"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {clamped}%
        </text>
        <text x="56" y="71" textAnchor="middle" fill="var(--color-muted)" fontSize="9.5" fontWeight="600">
          Kesiapan
        </text>
      </svg>

      <div className="space-y-1 min-w-0">
        <p className="title-3 text-[var(--color-ink)]">{label}</p>
        <p className="caption-2">{sublabel}</p>
      </div>
    </div>
  );
}
