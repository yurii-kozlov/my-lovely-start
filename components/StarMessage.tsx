"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

export type MessageContent = {
  emoji?: string;
  text: string;
  /** Shared-layout id of the star the card grows out of (e.g. `star-3`). */
  layoutId?: string;
};

type Props = {
  content: MessageContent | null;
  onClose: () => void;
  reducedMotion: boolean;
};

const SPRING = { type: "spring", stiffness: 200, damping: 24 } as const;

/**
 * A glass card that grows out of the tapped star into the center of the screen
 * and flows back into it on close (shared layout animation via `layoutId`).
 */
export default function StarMessage({ content, onClose, reducedMotion }: Props) {
  useEffect(() => {
    if (!content) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [content, onClose]);

  const layoutId = reducedMotion ? undefined : content?.layoutId;

  return (
    <AnimatePresence>
      {content && (
        <motion.div
          key="overlay"
          className="fixed inset-0 z-40 bg-[#0B1026]/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          onClick={onClose}
        />
      )}
      {content && (
        <div
          key={`wrap-${content.layoutId ?? content.text}`}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
          style={{
            paddingTop: "max(24px, env(safe-area-inset-top))",
            paddingBottom: "max(24px, env(safe-area-inset-bottom))",
            paddingLeft: "max(16px, env(safe-area-inset-left))",
            paddingRight: "max(16px, env(safe-area-inset-right))",
          }}
        >
          <motion.div
            layoutId={layoutId}
            role="dialog"
            aria-modal="true"
            aria-label={content.text}
            onClick={onClose}
            className="pointer-events-auto max-h-full w-[85%] max-w-sm cursor-pointer overflow-hidden border border-[#FFD98A]/30 bg-white/5 p-8 text-center shadow-[0_0_60px_rgba(255,217,138,0.25)] backdrop-blur-md"
            style={{ borderRadius: 24 }}
            initial={layoutId ? { opacity: 0.6 } : { opacity: 0, scale: reducedMotion ? 1 : 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={layoutId ? { opacity: 0 } : { opacity: 0, scale: reducedMotion ? 1 : 0.92 }}
            transition={layoutId ? { ...SPRING, opacity: { duration: 0.3 } } : { duration: 0.3 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.45, delay: reducedMotion ? 0.1 : 0.35, ease: "easeOut" }}
            >
              {content.emoji && <div className="mb-4 text-4xl">{content.emoji}</div>}
              <p className="text-lg leading-relaxed text-[#F5EBDD]">{content.text}</p>
              <p className="mt-6 text-xs tracking-wide text-[#F5EBDD]/40">торкнись, щоб закрити</p>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
