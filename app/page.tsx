"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CodeGate, { fetchStars } from "@/components/CodeGate";
import Constellation from "@/components/Constellation";
import Intro from "@/components/Intro";
import ShootingStar from "@/components/ShootingStar";
import SpecialStar from "@/components/SpecialStar";
import StarMessage, { type MessageContent } from "@/components/StarMessage";
import StarField from "@/components/StarField";
import TapEffect from "@/components/TapEffect";
import { TOTAL, useProgress } from "@/hooks/useProgress";
import { heartPoints } from "@/lib/heart";
import type { StarsPayload } from "@/lib/types";

type Phase = "loading" | "gate" | "intro" | "sky" | "finale";
type Sheet = { kind: "star"; id: number } | { kind: "shooting" } | { kind: "install" } | null;

type InstallEvent = Event & { prompt: () => Promise<void> };

const INSTALL_HINT: MessageContent = {
  emoji: "📲",
  text: "На iPhone: натисни «Поділитися» ⬆️ унизу Safari, потім «На початковий екран» ➕. І небо завжди буде поруч.",
};

function useContainerSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((s) => (s.w === width && s.h === height ? s : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, ...size };
}

export default function Home() {
  const reducedMotion = !!useReducedMotion();
  const { ready, progress, openedCount, allOpened, isOpened, open, catchShooting, reset, setCode } = useProgress();
  const { ref, w, h } = useContainerSize();

  const [phase, setPhase] = useState<Phase>("loading");
  const [payload, setPayload] = useState<StarsPayload | null>(null);
  const [gateError, setGateError] = useState<string>();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [finaleInstant, setFinaleInstant] = useState(false);
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [boost, setBoost] = useState(0);
  const [tapFx, setTapFx] = useState<{ key: number; x: number; y: number } | null>(null);
  const sheetPending = useRef(false);
  const authStarted = useRef(false);

  const enter = useCallback(
    (data: StarsPayload, opened: number) => {
      setPayload(data);
      if (opened >= TOTAL) {
        setFinaleInstant(true);
        setPhase("finale");
      } else {
        setPhase("intro");
      }
    },
    [],
  );

  // Silent re-auth with the saved code
  useEffect(() => {
    if (!ready || authStarted.current) return;
    authStarted.current = true;
    const code = progress.code;
    if (!code) {
      setPhase("gate");
      return;
    }
    fetchStars(code)
      .then((res) => {
        if (res === "unauthorized") {
          setCode(undefined);
          setPhase("gate");
        } else {
          enter(res, openedCount);
        }
      })
      .catch(() => {
        setGateError("Немає зв'язку з небом. Перевір інтернет 🌙");
        setPhase("gate");
      });
  }, [ready, progress.code, openedCount, setCode, enter]);

  // PWA install prompt (Android) + standalone detection
  useEffect(() => {
    setStandalone(
      window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true,
    );
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  // Finale layout: the text block is pinned to the bottom and measured; the heart fits the space above it.
  const [finaleBlockH, setFinaleBlockH] = useState(0);
  const heart = useMemo(() => {
    if (!w || !h) return [];
    const blockH = finaleBlockH || h * 0.48; // estimate until measured
    return heartPoints(w, h, 28, h - blockH - 12);
  }, [w, h, finaleBlockH]);

  const stars = payload?.stars ?? [];
  const inHeart = phase === "finale";
  const showStars = (phase === "sky" || phase === "finale") && w > 0;

  const tapStar = (id: number, x: number, y: number) => {
    if (sheetPending.current || sheet) return;
    sheetPending.current = true;
    navigator.vibrate?.([10, 40, 14]);
    setBoost((b) => b + 1);
    setTapFx({ key: Date.now(), x, y });
    // let the burst start, then grow the card out of the star
    const delay = reducedMotion ? 0 : 140;
    setTimeout(() => {
      open(id);
      setSheet({ kind: "star", id });
      sheetPending.current = false;
    }, delay);
    setTimeout(() => setTapFx((fx) => (fx && fx.x === x && fx.y === y ? null : fx)), 1600);
  };

  const closeSheet = useCallback(() => {
    const wasStar = sheet?.kind === "star";
    setSheet(null);
    if (wasStar && allOpened && phase === "sky") {
      setFinaleInstant(reducedMotion);
      setTimeout(() => {
        setPhase("finale");
        setBoost((b) => b + 1);
      }, 800);
    }
  }, [sheet, allOpened, phase, reducedMotion]);

  const replay = () => {
    setFinaleInstant(false);
    reset();
    setPhase("sky");
    setBoost((b) => b + 1);
  };

  const install = async () => {
    if (installEvent) {
      await installEvent.prompt();
      setInstallEvent(null);
    } else {
      setSheet({ kind: "install" });
    }
  };

  // Messages follow the order of opening, not the star: the n-th opened star shows messages[n].
  const sheetContent: MessageContent | null = (() => {
    if (!sheet || !payload) return null;
    if (sheet.kind === "install") return INSTALL_HINT;
    if (sheet.kind === "shooting") return { text: payload.shootingStar };
    const idx = progress.assigned[sheet.id];
    const m = idx === undefined ? undefined : payload.stars[idx];
    return m ? { emoji: m.emoji, text: m.text, layoutId: `star-${sheet.id}` } : null;
  })();

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <StarField dim={inHeart} reducedMotion={reducedMotion} boost={boost} />

      <LayoutGroup>
        <div ref={ref} className="relative mx-auto h-dvh w-full max-w-[480px]">
          <AnimatePresence mode="wait">
            {phase === "gate" && (
              <CodeGate
                key="gate"
                initialError={gateError}
                onSuccess={(data, code) => {
                  setCode(code);
                  enter(data, openedCount);
                }}
              />
            )}
            {phase === "intro" && <Intro key="intro" onStart={() => setPhase("sky")} />}
          </AnimatePresence>

          {/* counter */}
          <AnimatePresence>
            {phase === "sky" && (
              <motion.div
                key="counter"
                className="pt-safe pointer-events-none absolute inset-x-0 top-0 z-10 text-center text-[15px] tracking-wide text-cream/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
              >
                <motion.span
                  key={openedCount}
                  className="inline-block"
                  initial={openedCount && !reducedMotion ? { scale: 1.7, color: "#FFB9CC" } : false}
                  animate={{ scale: 1, color: "rgba(245,235,221,0.6)" }}
                  transition={{ type: "spring", stiffness: 300, damping: 14 }}
                >
                  {openedCount}
                </motion.span>{" "}
                / {TOTAL} ✨
              </motion.div>
            )}
          </AnimatePresence>

          {tapFx && w > 0 && (
            <TapEffect key={tapFx.key} x={tapFx.x} y={tapFx.y} reducedMotion={reducedMotion} />
          )}

          {/* special stars */}
          {showStars && (
            <motion.div
              className="pointer-events-none absolute inset-0 z-20"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: finaleInstant ? 0.6 : 1.6 }}
            >
              {stars.map((s, i) => {
                const target = inHeart && heart[i] ? heart[i] : { x: (s.x / 100) * w, y: (s.y / 100) * h };
                return (
                  <SpecialStar
                    key={s.id}
                    layoutId={`star-${s.id}`}
                    index={i}
                    label={`Зірка ${s.id}`}
                    x={target.x}
                    y={target.y}
                    opened={isOpened(s.id)}
                    heart={inHeart}
                    instant={finaleInstant || (reducedMotion && inHeart)}
                    reducedMotion={reducedMotion}
                    onTap={() => tapStar(s.id, target.x, target.y)}
                  />
                );
              })}
            </motion.div>
          )}

          <AnimatePresence>
            {inHeart && payload && heart.length > 0 && (
              <Constellation
                key="finale"
                points={heart}
                width={w}
                height={h}
                onMeasure={setFinaleBlockH}
                finale={payload.finale}
                instant={finaleInstant || reducedMotion}
                canInstall={!standalone}
                onReplay={replay}
                onInstall={install}
              />
            )}
          </AnimatePresence>
        </div>

        <ShootingStar
          enabled={phase === "sky" && !sheet && !reducedMotion}
          catchable={!progress.shootingCaught}
          onCatch={() => {
            catchShooting();
            setSheet({ kind: "shooting" });
          }}
        />

        <StarMessage content={sheetContent} onClose={closeSheet} reducedMotion={reducedMotion} />
      </LayoutGroup>
    </main>
  );
}
