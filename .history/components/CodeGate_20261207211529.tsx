"use client";

import { motion, useAnimationControls } from "framer-motion";
import { useState, type FormEvent } from "react";
import type { StarsPayload } from "@/lib/types";

type Props = {
  onSuccess: (payload: StarsPayload, code: string) => void;
  initialError?: string;
};

export async function fetchStars(code: string): Promise<StarsPayload | "unauthorized"> {
  const res = await fetch("/api/stars", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
    cache: "no-store",
  });
  if (res.status === 401) return "unauthorized";
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as StarsPayload;
}

export default function CodeGate({ onSuccess, initialError }: Props) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError ?? "");
  const shake = useAnimationControls();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const value = code.trim();
    if (!value || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await fetchStars(value);
      if (result === "unauthorized") {
        navigator.vibrate?.([30, 40, 30]);
        setError("Не той код. Спробуй ще 💛");
        shake.start({ x: [0, -10, 10, -6, 6, -2, 0], transition: { duration: 0.45 } });
      } else {
        onSuccess(result, value);
      }
    } catch {
      setError("Немає зв'язку з небом. Перевір інтернет 🌙");
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      className="absolute inset-0 z-30 flex flex-col items-center justify-center px-8 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
    >
      <div className="mb-2 text-4xl">🔒</div>
      <h1 className="mb-8 text-xl font-semibold text-cream">Це небо — тільки для тебе</h1>
      <motion.form onSubmit={submit} animate={shake} className="flex w-full max-w-xs flex-col gap-4">
        <input
          type="password"
          inputMode="numeric"
          autoComplete="one-time-code"
          enterKeyHint="go"
          aria-label="Код"
          placeholder="Код"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="h-14 w-full rounded-2xl bg-white/5 px-4 text-center text-2xl tracking-[0.3em] text-cream ring-1 ring-white/15 placeholder:tracking-normal placeholder:text-cream/30 focus:ring-gold/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !code.trim()}
          className="h-14 w-full rounded-2xl bg-gold/15 text-lg font-semibold text-gold ring-1 ring-gold/35 transition-opacity active:bg-gold/25 disabled:opacity-50"
        >
          {busy ? "…" : "Відкрити ✨"}
        </button>
      </motion.form>
      <p className="mt-4 min-h-6 text-[15px] text-[#F2B8A0]" role="alert">
        {error}
      </p>
      <p className="mt-6 text-[15px] text-cream/55">Підказка: наша перша кава ☕</p>
    </motion.div>
  );
}
