"use client";

import { motion } from "framer-motion";

export default function Intro({ onStart }: { onStart: () => void }) {
  return (
    <motion.div
      className="absolute inset-0 z-30 flex flex-col items-center justify-center px-8 text-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.2 } }}
    >
      <motion.h1
        className="mb-10 text-[26px] font-semibold leading-snug text-cream"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.8, delay: 0.4, ease: "easeOut" }}
      >
        Подивись на небо,
        <br />
        моя хороша ✨
      </motion.h1>
      <motion.button
        type="button"
        onClick={onStart}
        className="h-14 min-w-48 rounded-full bg-gold/15 px-10 text-lg font-semibold text-gold ring-1 ring-gold/35 active:bg-gold/25"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 1.8 }}
      >
        Дивитись
      </motion.button>
    </motion.div>
  );
}
