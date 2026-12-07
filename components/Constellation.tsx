"use client";

import { motion } from "framer-motion";
import { isCompact, type Point } from "@/lib/heart";
import type { Finale } from "@/lib/types";

type Props = {
  points: Point[];
  width: number;
  height: number;
  /** y (px) of the bottom of the heart */
  bottom: number;
  finale: Finale;
  /** Show everything at once (returning visitor / reduced motion). */
  instant: boolean;
  canInstall: boolean;
  onReplay: () => void;
  onInstall: () => void;
};

/** Seconds: stars need ~1.8 s + 11·0.09 s stagger to settle into the heart. */
const LINES_START = 2.6;
const LINE_STEP = 0.16;
const LINE_DURATION = 0.4;

export default function Constellation({ points, width, height, bottom, finale, instant, canInstall, onReplay, onInstall }: Props) {
  const textDelay = instant ? 0.2 : LINES_START + points.length * LINE_STEP + 0.4;
  const compact = isCompact(height);
  const signatureDelay = instant ? 0.4 : textDelay + 0.6 + 1.2;
  const buttonsDelay = instant ? 0.6 : signatureDelay + 1;

  return (
    <motion.div className="pointer-events-none absolute inset-0 z-10" exit={{ opacity: 0, transition: { duration: 0.6 } }}>
      <svg className="absolute inset-0" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
        {points.map((p, i) => {
          const q = points[(i + 1) % points.length];
          return (
            <motion.path
              key={i}
              d={`M ${p.x} ${p.y} L ${q.x} ${q.y}`}
              stroke="rgba(255,217,138,0.6)"
              strokeWidth={1}
              strokeLinecap="round"
              fill="none"
              initial={instant ? { pathLength: 1, opacity: 0 } : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={
                instant
                  ? { duration: 0.8 }
                  : {
                      pathLength: { duration: LINE_DURATION, delay: LINES_START + i * LINE_STEP, ease: "easeInOut" },
                      opacity: { duration: 0.05, delay: LINES_START + i * LINE_STEP },
                    }
              }
            />
          );
        })}
      </svg>

      <div
        className="pb-safe absolute inset-x-0 bottom-0 flex flex-col items-center px-6 text-center"
        style={{ top: bottom + (compact ? 18 : 28) }}
      >
        <motion.h2
          className={`font-script leading-tight text-gold ${compact ? "text-[34px]" : "text-[40px]"}`}
          style={{ textShadow: "0 0 18px rgba(255,217,138,0.35)" }}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: textDelay }}
        >
          {finale.title}
        </motion.h2>
        <div className="mt-3 flex w-full max-w-[22rem] flex-col">
          <motion.p
            className="text-[17.5px] leading-[1.5] text-cream"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4, delay: textDelay + 0.6 }}
          >
            {finale.text}
          </motion.p>
          {finale.signature && (
            <motion.p
              className="mt-3 self-end pr-2 font-script text-[26px] leading-none text-gold"
              style={{ textShadow: "0 0 14px rgba(255,217,138,0.3)" }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: signatureDelay }}
            >
              {finale.signature}
            </motion.p>
          )}
        </div>
        <motion.div
          className="pointer-events-auto mt-auto flex w-full max-w-xs flex-col gap-3 pt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: buttonsDelay }}
        >
          <button
            type="button"
            onClick={onReplay}
            className="h-12 w-full rounded-2xl bg-gold/15 text-[17px] font-semibold text-gold ring-1 ring-gold/35 active:bg-gold/25"
          >
            Подивитись ще раз
          </button>
          {canInstall && (
            <button
              type="button"
              onClick={onInstall}
              className="h-12 w-full rounded-2xl text-[16px] text-cream/75 ring-1 ring-white/15 active:bg-white/5"
            >
              Додати на головний екран
            </button>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
