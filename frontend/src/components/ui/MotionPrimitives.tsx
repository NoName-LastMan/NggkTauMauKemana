"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowRight } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/**
 * Razor-thin GPU scroll progress telemetry rail along the sticky navbar bottom edge.
 */
export function ScrollProgressLine({ className }: { className?: string }) {
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "left" }}
      className={cn(
        "pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-[var(--color-accent)]",
        className
      )}
    />
  );
}

/**
 * Scroll-entered block reveal that keeps content readable by default (no opacity:0 trap).
 */
export function EditorialReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = Boolean(useReducedMotion());

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0.92, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: reduced ? 0 : 0.42,
        delay: reduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered cell wrapper for cards/steps (progressive GPU translateY reveal).
 */
export function StaggerRevealItem({
  index,
  children,
  className,
}: {
  index: number;
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = Boolean(useReducedMotion());
  const cappedDelay = Math.min(index, 6) * 0.045;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0.92, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: reduced ? 0 : 0.34,
        delay: reduced ? 0 : cappedDelay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Signature Halo Pill Submit Button with directional GPU orb indicator.
 */
export function HaloSubmitButton({
  disabled,
  loading,
  idleLabel,
  busyLabel,
  className,
}: {
  disabled?: boolean;
  loading?: boolean;
  idleLabel: string;
  busyLabel: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "halo-cta-pill w-full min-h-[54px] rounded-full pl-6 pr-2 py-2 flex items-center justify-between gap-3 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed",
        className
      )}
    >
      <span className="font-display text-[15px] font-bold tracking-[-0.01em]">
        {loading ? busyLabel : idleLabel}
      </span>
      <span className="halo-cta-orb flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
        <ArrowRight size={18} weight="bold" aria-hidden="true" />
      </span>
    </button>
  );
}

