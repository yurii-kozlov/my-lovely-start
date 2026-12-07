"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

type Props = {
  /** Shared-layout id the message card grows out of. */
  layoutId?: string;
  index: number;
  label: string;
  /** Current target position in px (center of the star). */
  x: number;
  y: number;
  opened: boolean;
  /** In heart formation: fly with a spring, no taps. */
  heart: boolean;
  /** Skip flight animation (reduced motion / instant finale). */
  instant: boolean;
  reducedMotion: boolean;
  onTap: () => void;
};

const HIT = 48;

/** Unopened: warm gold. Opened: soft rose — clearly "already seen", still warm and gentle. */
const GOLD_CORE = "radial-gradient(circle, #FFF4DA 0%, #FFD98A 55%, #F5B85C 100%)";
const ROSE_CORE = "radial-gradient(circle, #FFF1F5 0%, #FFB9CC 55%, #EE8AA8 100%)";
const GOLD_HALO = "radial-gradient(circle, rgba(255,217,138,0.45) 0%, rgba(255,217,138,0.12) 45%, transparent 70%)";
const ROSE_HALO = "radial-gradient(circle, rgba(255,170,198,0.5) 0%, rgba(255,150,185,0.14) 45%, transparent 70%)";

export default function SpecialStar({ layoutId, index, label, x, y, opened, heart, instant, reducedMotion, onTap }: Props) {
  const [flash, setFlash] = useState(0);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (!instant) setMoving(true);
  }, [heart, instant]);

  const handleTap = () => {
    setFlash((n) => n + 1);
    onTap();
  };

  const pulse = !opened && !heart && !reducedMotion;
  const fade = { duration: reducedMotion ? 0.2 : 0.9, ease: "easeOut" } as const;

  return (
    <motion.button
      type="button"
      aria-label={opened ? `${label} (відкрита)` : label}
      disabled={heart}
      onClick={handleTap}
      className="pointer-events-auto absolute left-0 top-0 flex items-center justify-center rounded-full disabled:pointer-events-none"
      style={{ width: HIT, height: HIT, marginLeft: -HIT / 2, marginTop: -HIT / 2, willChange: moving ? "transform" : "auto" }}
      initial={false}
      animate={{ x, y }}
      transition={
        instant
          ? { duration: 0 }
          : { type: "spring", stiffness: 38, damping: 12, mass: 1.1, delay: heart ? index * 0.09 : index * 0.04 }
      }
      onAnimationComplete={() => setMoving(false)}
    >
      {/* halo: gold pulsing → steady rose once opened */}
      <motion.span
        className="pointer-events-none absolute rounded-full"
        style={{ width: 44, height: 44, background: GOLD_HALO }}
        initial={false}
        animate={pulse ? { opacity: [0.45, 0.9, 0.45], scale: [0.85, 1.12, 0.85] } : { opacity: opened ? 0 : 0.6, scale: 1 }}
        transition={pulse ? { duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: (index * 0.53) % 3.2 } : fade}
      />
      <motion.span
        className="pointer-events-none absolute rounded-full"
        style={{ width: 52, height: 52, background: ROSE_HALO }}
        initial={false}
        animate={{ opacity: opened ? 1 : 0 }}
        transition={fade}
      />

      {/* thin ring marking a read star */}
      <motion.span
        className="pointer-events-none absolute rounded-full"
        style={{ width: 26, height: 26, border: "1px solid rgba(255,185,204,0.45)" }}
        initial={false}
        animate={opened && !heart ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
        transition={{ ...fade, delay: opened && !reducedMotion ? 0.35 : 0 }}
      />

      {/* core: flash on tap, then cross-fade gold → rose */}
      <motion.span
        key={flash}
        className="pointer-events-none relative block rounded-full"
        style={{ width: 14, height: 14 }}
        animate={flash && !reducedMotion ? { scale: [1, 1.8, 1.15] } : { scale: opened ? 1.15 : 1 }}
        transition={{ duration: 0.6, times: [0, 0.35, 1], ease: "easeOut" }}
      >
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background: GOLD_CORE,
            boxShadow: "0 0 8px 2px rgba(255,217,138,0.55), 0 0 18px 5px rgba(255,190,110,0.18)",
          }}
        />
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{
            background: ROSE_CORE,
            boxShadow: "0 0 10px 3px rgba(255,170,198,0.7), 0 0 26px 8px rgba(238,138,168,0.28)",
          }}
          initial={false}
          animate={{ opacity: opened ? 1 : 0 }}
          transition={{ ...fade, delay: opened && flash && !reducedMotion ? 0.2 : 0 }}
        />
      </motion.span>

      {/* invisible anchor the message card grows from / flows back into */}
      {layoutId && !heart && !reducedMotion && (
        <motion.span
          layoutId={layoutId}
          className="pointer-events-none absolute block"
          style={{ width: 14, height: 14, borderRadius: 24, opacity: 0 }}
        />
      )}

      {/* ripple */}
      {flash > 0 && (
        <motion.span
          key={`r${flash}`}
          className="pointer-events-none absolute rounded-full"
          style={{ width: 20, height: 20, border: "1px solid rgba(255,200,180,0.75)" }}
          initial={{ scale: 0.4, opacity: 0.7 }}
          animate={{ scale: 3.4, opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.3 : 1, ease: "easeOut" }}
        />
      )}
    </motion.button>
  );
}
