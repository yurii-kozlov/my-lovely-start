"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type Flight = { id: number; x0: number; y0: number; dx: number; dy: number };

type Props = {
  enabled: boolean;
  /** Tapping it shows a message (only until caught once). */
  catchable: boolean;
  onCatch: () => void;
};

const DURATION = 1.2;
const ANGLE = (35 * Math.PI) / 180;
const TAIL = 130;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Easter egg: a shooting star crosses the sky every 12–20 s. */
export default function ShootingStar({ enabled, catchable, onCatch }: Props) {
  const [flight, setFlight] = useState<Flight | null>(null);
  const [caughtId, setCaughtId] = useState<number | null>(null);
  const counter = useRef(0);

  useEffect(() => {
    if (!enabled || flight) return;
    const timer = setTimeout(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const len = Math.min(vw * 0.75 + 160, 900);
      setFlight({
        id: ++counter.current,
        x0: rand(vw * 0.45, vw * 1.0),
        y0: rand(vh * 0.04, vh * 0.35),
        dx: -Math.cos(ANGLE) * len,
        dy: Math.sin(ANGLE) * len,
      });
    }, rand(12000, 20000));
    return () => clearTimeout(timer);
  }, [enabled, flight]);

  // stop an in-flight star when disabled (e.g. a sheet opened)
  useEffect(() => {
    if (!enabled) setFlight(null);
  }, [enabled]);

  const handleTap = () => {
    if (!flight) return;
    navigator.vibrate?.(10);
    setCaughtId(flight.id);
    if (catchable) onCatch();
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden={!flight}>
      <AnimatePresence>
        {flight && (
          <motion.div
            key={flight.id}
            className="absolute left-0 top-0"
            initial={{ x: flight.x0, y: flight.y0, opacity: 0 }}
            animate={{
              x: flight.x0 + flight.dx,
              y: flight.y0 + flight.dy,
              opacity: [0, 1, 1, 0],
            }}
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: DURATION, ease: "easeIn", opacity: { duration: DURATION, times: [0, 0.15, 0.75, 1] } }}
            onAnimationComplete={() => setFlight(null)}
            style={{ willChange: "transform" }}
          >
            {/* tail, pointing back up-right */}
            <span
              className="absolute left-0 top-0 block h-[2px] rounded-full"
              style={{
                width: TAIL,
                marginTop: -1,
                transformOrigin: "0 50%",
                transform: `rotate(${-35}deg)`,
                background: "linear-gradient(to right, rgba(255,236,190,0.95), rgba(255,217,138,0.35) 40%, transparent)",
              }}
            />
            {/* head */}
            <span
              className="absolute block rounded-full"
              style={{
                width: 5,
                height: 5,
                left: -2.5,
                top: -2.5,
                background: "#FFF1D0",
                boxShadow: caughtId === flight.id ? "0 0 16px 6px rgba(255,217,138,0.8)" : "0 0 8px 3px rgba(255,217,138,0.6)",
              }}
            />
            {/* generous hit zone */}
            <button
              type="button"
              aria-label="Падаюча зірка"
              onClick={handleTap}
              className="pointer-events-auto absolute rounded-full"
              style={{ width: 72, height: 72, left: -36, top: -36 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
