"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

function Word({
  progress,
  start,
  end,
  children,
}: {
  progress: MotionValue<number>;
  start: number;
  end: number;
  children: string;
}) {
  const opacity = useTransform(progress, [start, end], [0.28, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block mr-[0.26em]">
      {children}
    </motion.span>
  );
}

const TAGLINE_LINES = [
  "Setiap usaha kecil berhak tampil layak di depan warga sekitar.",
  "Setiap keputusan kreator dan bahan baku layak didukung hitungan nyata, bukan sekadar tebakan.",
];

export function TaglineReveal() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.55"],
  });

  const allWords = TAGLINE_LINES.join(" ").split(/\s+/);

  return (
    <section
      ref={containerRef}
      aria-label="Pernyataan nilai utama"
      className="py-20 lg:py-28 border-y border-[var(--color-accent-hover)] bg-studio-indigo text-[var(--color-accent-ink)]"
    >
      <div className="container-page relative z-10">
        <div className="max-w-[680px]">
          <h2 className="heading-2 text-[var(--color-accent-ink)] leading-[1.12]">
            {prefersReduced ? (
              <span>{TAGLINE_LINES.join(" ")}</span>
            ) : (
              <>
                <span className="sr-only">{TAGLINE_LINES.join(" ")}</span>
                <span aria-hidden="true">
                  {allWords.map((word, index) => (
                    <Word
                      key={`${word}-${index}`}
                      progress={scrollYProgress}
                      start={index / allWords.length}
                      end={(index + 1) / allWords.length}
                    >
                      {word}
                    </Word>
                  ))}
                </span>
              </>
            )}
          </h2>
        </div>
      </div>
    </section>
  );
}
