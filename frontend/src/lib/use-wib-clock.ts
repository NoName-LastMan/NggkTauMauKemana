"use client";

import * as React from "react";

let currentMinuteBucket = Math.floor(Date.now() / 60000);
const listeners = new Set<() => void>();
let intervalId: ReturnType<typeof setInterval> | null = null;

function subscribeClock(listener: () => void) {
  listeners.add(listener);
  if (!intervalId && typeof window !== "undefined") {
    intervalId = setInterval(() => {
      const next = Math.floor(Date.now() / 60000);
      if (next !== currentMinuteBucket) {
        currentMinuteBucket = next;
        listeners.forEach((cb) => cb());
      }
    }, 30000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };
}

function getClientMinuteBucket(): number | null {
  return currentMinuteBucket;
}

function getServerMinuteBucket(): number | null {
  return null;
}

/**
 * Hydration-safe current Date updated once per minute on the client; returns null during SSR.
 */
export function useWibNow(): Date | null {
  const bucket = React.useSyncExternalStore(
    subscribeClock,
    getClientMinuteBucket,
    getServerMinuteBucket
  );
  return React.useMemo(() => (bucket === null ? null : new Date(bucket * 60000)), [bucket]);
}

