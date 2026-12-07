"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const KEY = "starry:v1";
const VERSION = 2;
export const TOTAL = 12;

export type Progress = {
  version: typeof VERSION;
  code?: string;
  /**
   * starId → index into the ordered messages list.
   * The n-th star opened (whichever it is) gets message n, so the story always
   * reads in order; reopening a star shows the same message again.
   */
  assigned: Record<number, number>;
  shootingCaught: boolean;
};

const EMPTY: Progress = { version: VERSION, assigned: {}, shootingCaught: false };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const p = JSON.parse(raw) as Partial<Progress> & { code?: unknown };
    const code = typeof p.code === "string" ? p.code : undefined;
    // old format (v1: opened[] tied to star ids) → keep the code, reset progress
    if (p.version !== VERSION || !p.assigned || typeof p.assigned !== "object") {
      return { ...EMPTY, code };
    }
    const assigned: Record<number, number> = {};
    for (const [id, idx] of Object.entries(p.assigned)) {
      if (Number.isInteger(Number(id)) && Number.isInteger(idx)) assigned[Number(id)] = idx as number;
    }
    return { version: VERSION, code, assigned, shootingCaught: !!p.shootingCaught };
  } catch {
    return EMPTY;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loaded = load();
    setProgress(loaded);
    try {
      localStorage.setItem(KEY, JSON.stringify(loaded)); // persist migration
    } catch {
      // ignore
    }
    setReady(true);
  }, []);

  const update = useCallback((fn: (p: Progress) => Progress) => {
    setProgress((prev) => {
      const next = fn(prev);
      if (next === prev) return prev;
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // storage unavailable (private mode) — keep in memory
      }
      return next;
    });
  }, []);

  /** Mark a star opened; on first open it gets the next unused message index. */
  const open = useCallback(
    (id: number) =>
      update((p) => {
        if (id in p.assigned) return p;
        const used = new Set(Object.values(p.assigned));
        let next = 0;
        while (used.has(next)) next++;
        return { ...p, assigned: { ...p.assigned, [id]: next } };
      }),
    [update],
  );
  const catchShooting = useCallback(() => update((p) => ({ ...p, shootingCaught: true })), [update]);
  const reset = useCallback(() => update((p) => ({ ...p, assigned: {} })), [update]);
  const setCode = useCallback((code: string | undefined) => update((p) => ({ ...p, code })), [update]);

  const openedCount = useMemo(() => Object.keys(progress.assigned).length, [progress.assigned]);

  return {
    ready,
    progress,
    openedCount,
    allOpened: openedCount >= TOTAL,
    isOpened: (id: number) => id in progress.assigned,
    open,
    catchShooting,
    reset,
    setCode,
  };
}
