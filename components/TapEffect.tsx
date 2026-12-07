"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

type Props = {
  /** Tapped star center, px in the sky column. */
  x: number;
  y: number;
  reducedMotion: boolean;
};

const SPARKS = 16;
const GOLD = "#FFD98A";
const ROSE = "#FFB9CC";

/**
 * The "wow" moment of opening a star:
 * a soft bloom of light, a double shockwave and sparks bursting out of the star.
 */
export default function TapEffect({ x, y, reducedMotion }: Props) {
  const sparks = useMemo(
    () =>
      Array.from({ length: SPARKS }, (_, i) => {
        const angle = (i / SPARKS) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
        const dist = 38 + Math.random() * 46;
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          size: 2 + Math.random() * 2.5,
          color: i % 2 ? ROSE : GOLD,
          duration: 0.8 + Math.random() * 0.5,
        };
      }),
    [],
  );


  if (reducedMotion) {
    return (
      <motion.div
        className="pointer-events-none absolute left-0 top-0 rounded-full"
        style={{
          width: 200,
          height: 200,
          marginLeft: -100,
          marginTop: -100,
          x,
          y,
          background: "radial-gradient(circle, rgba(255,200,180,0.22), transparent 65%)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.8 }}
      />
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-[45]" aria-hidden>
      {/* bloom: the sky lights up softly around the star */}
      <motion.div
        className="absolute left-0 top-0 rounded-full"
        style={{
          width: 320,
          height: 320,
          marginLeft: -160,
          marginTop: -160,
          x,
          y,
          background:
            "radial-gradient(circle, rgba(255,214,170,0.28) 0%, rgba(255,170,198,0.12) 35%, transparent 68%)",
        }}
        initial={{ scale: 0.2, opacity: 0 }}
        animate={{ scale: 1.3, opacity: [0, 1, 0] }}
        transition={{ duration: 1.3, ease: "easeOut", opacity: { times: [0, 0.25, 1], duration: 1.3 } }}
      />

      {/* double shockwave */}
      {[0, 0.16].map((delay) => (
        <motion.div
          key={delay}
          className="absolute left-0 top-0 rounded-full"
          style={{
            width: 24,
            height: 24,
            marginLeft: -12,
            marginTop: -12,
            x,
            y,
            border: `1.5px solid ${delay ? "rgba(255,185,204,0.6)" : "rgba(255,217,138,0.7)"}`,
            boxShadow: "0 0 12px rgba(255,200,170,0.35)",
          }}
          initial={{ scale: 0.3, opacity: 0.9 }}
          animate={{ scale: delay ? 6 : 4.2, opacity: 0 }}
          transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
        />
      ))}

      {/* sparks */}
      {sparks.map((s, i) => (
        <motion.span
          key={i}
          className="absolute left-0 top-0 block rounded-full"
          style={{
            width: s.size,
            height: s.size,
            marginLeft: -s.size / 2,
            marginTop: -s.size / 2,
            background: s.color,
            boxShadow: `0 0 6px 1px ${s.color}`,
          }}
          initial={{ x, y, opacity: 1, scale: 1 }}
          animate={{ x: x + s.dx, y: y + s.dy + 10, opacity: [1, 1, 0], scale: [1.2, 1, 0.3] }}
          transition={{ duration: s.duration, ease: [0.12, 0.9, 0.3, 1], opacity: { times: [0, 0.6, 1], duration: s.duration } }}
        />
      ))}

    </div>
  );
}
