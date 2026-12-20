"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import confetti from "canvas-confetti";
import { playBoom, playCoin, playDing, playLever, unlockAudio } from "@/lib/casinoSounds";

type JackpotCounterProps = {
  onRestart: () => void;
};

const COUNT_MS = 9000;
const FINAL_EXPONENT = 12;
const FINAL_VALUE = 10 ** FINAL_EXPONENT;

const MILESTONES = [
  { exponent: 3, label: "¡MIL!" },
  { exponent: 6, label: "¡UN MILLÓN!" },
  { exponent: 9, label: "¡MIL MILLONES!" },
];

const formatter = new Intl.NumberFormat("es-PE");

type Shapes = { coin: confetti.Shape; heart: confetti.Shape; gem: confetti.Shape };

let cachedShapes: Shapes | null = null;

function shapes(): Shapes {
  if (!cachedShapes) {
    cachedShapes = {
      coin: confetti.shapeFromText({ text: "🪙", scalar: 2.4 }),
      heart: confetti.shapeFromText({ text: "💖", scalar: 2.4 }),
      gem: confetti.shapeFromText({ text: "💎", scalar: 2.4 }),
    };
  }
  return cachedShapes;
}

function coinBurst(count: number, velocity: number) {
  confetti({
    particleCount: count,
    angle: 90,
    spread: 75,
    startVelocity: velocity,
    origin: { x: 0.15 + Math.random() * 0.7, y: 1.05 },
    shapes: [shapes().coin],
    scalar: 2.4,
    gravity: 1.15,
    ticks: 220,
    flat: true,
  });
}

function Bulbs({ fast }: { fast: boolean }) {
  return (
    <div className="flex justify-between px-2">
      {Array.from({ length: 13 }, (_, i) => (
        <span
          key={i}
          className="luz h-2.5 w-2.5 rounded-full bg-amber-200 shadow-[0_0_10px_#fde68a]"
          style={{
            animationDelay: `${(i % 2) * (fast ? 0.15 : 0.9)}s`,
            animationDuration: fast ? "0.3s" : "1.8s",
          }}
        />
      ))}
    </div>
  );
}

export default function JackpotCounter({ onRestart }: JackpotCounterProps) {
  const [stage, setStage] = useState<"palanca" | "contando" | "pum" | "final">("palanca");
  const [value, setValue] = useState(0);
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState("");
  const [labelKey, setLabelKey] = useState(0);
  const [lever, setLever] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const shake = useAnimationControls();

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      confetti.reset();
    };
  }, []);

  useEffect(() => {
    if (stage !== "contando") return;
    let frame = 0;
    const start = performance.now();
    let lastCoin = 0;
    let lastBurst = 0;
    let reached = 0;

    const loop = (now: number) => {
      const p = Math.min(1, (now - start) / COUNT_MS);
      const exponent = FINAL_EXPONENT * Math.pow(p, 1.12);
      setProgress(p);
      setValue(p >= 1 ? FINAL_VALUE : Math.floor(10 ** exponent));

      if (now - lastCoin > 170 - 125 * p) {
        playCoin();
        lastCoin = now;
      }
      if (now - lastBurst > 420 - 220 * p) {
        coinBurst(3 + Math.round(9 * p), 42 + 22 * p);
        lastBurst = now;
      }
      const milestone = MILESTONES[reached];
      if (milestone && exponent >= milestone.exponent) {
        reached += 1;
        playDing();
        setLabel(milestone.label);
        setLabelKey((k) => k + 1);
        coinBurst(25, 60);
      }

      if (p < 1) {
        frame = requestAnimationFrame(loop);
      } else {
        setLabel("¡UN MILLÓN DE MILLONES!");
        setLabelKey((k) => k + 1);
        setStage("pum");
      }
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [stage]);

  useEffect(() => {
    if (stage !== "pum") return;
    playBoom();
    void shake.start({
      x: [0, -18, 16, -12, 10, -6, 4, 0],
      y: [0, 10, -8, 6, -4, 2, 0],
      transition: { duration: 0.7 },
    });

    const s = shapes();
    const blast = (x: number, angle: number) =>
      confetti({
        particleCount: 70,
        angle,
        spread: 80,
        startVelocity: 75,
        origin: { x, y: 0.75 },
        shapes: [s.coin, s.coin, s.heart, s.gem],
        scalar: 2.6,
        gravity: 0.9,
        ticks: 320,
        flat: true,
      });
    blast(0.05, 60);
    blast(0.95, 120);
    confetti({
      particleCount: 160,
      spread: 360,
      startVelocity: 55,
      origin: { x: 0.5, y: 0.4 },
      colors: ["#fde68a", "#f59e0b", "#f472b6", "#ffffff"],
      ticks: 260,
    });

    let rain = 0;
    const rainTimer = setInterval(() => {
      coinBurst(8, 55);
      playCoin();
      rain += 1;
      if (rain > 10) clearInterval(rainTimer);
    }, 380);
    const toFinal = setTimeout(() => setStage("final"), 2200);
    return () => {
      clearInterval(rainTimer);
      clearTimeout(toFinal);
    };
  }, [stage, shake]);

  const pull = () => {
    if (lever) return;
    unlockAudio();
    playLever();
    setLever(true);
    timers.current.push(setTimeout(() => setStage("contando"), 700));
  };

  const counting = stage !== "palanca";
  const p = stage === "contando" ? progress : 1;
  const fontSize = `min(${3.6 + 3.2 * p}vw, ${2 + 1.9 * p}rem)`;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 text-center">
      <AnimatePresence>
        {stage === "pum" && (
          <motion.div
            className="pointer-events-none fixed inset-0 z-40 bg-white"
            initial={{ opacity: 0.95 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          />
        )}
      </AnimatePresence>

      <motion.div animate={shake} className="w-full">
        <div className="relative w-full overflow-hidden rounded-[2rem] border-4 border-amber-300 bg-gradient-to-b from-[#3b0a12] via-[#1a0710] to-[#0c0306] py-4 shadow-[0_0_60px_rgba(251,191,36,0.45)]">
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[180%] w-[180%] -translate-x-1/2 -translate-y-1/2 opacity-25"
            style={{
              background:
                "repeating-conic-gradient(from 0deg, #fbbf24 0deg 10deg, transparent 10deg 20deg)",
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: counting ? 6 : 30, repeat: Infinity, ease: "linear" }}
          />

          <div className="relative">
            <Bulbs fast={stage === "contando" || stage === "pum"} />

            <p className={`mt-3 text-sm font-black uppercase tracking-[0.2em] text-amber-200 sm:text-base sm:tracking-[0.35em] ${stage === "palanca" ? "px-12 sm:px-16" : "px-4"}`}>
              🎰 Te amo tanto como… 🎰
            </p>

            <div className="flex min-h-[9.5rem] flex-col items-center justify-center px-2 sm:min-h-[11rem]">
              <AnimatePresence mode="popLayout">
                {label && (
                  <motion.p
                    key={labelKey}
                    initial={{ scale: 2.4, opacity: 0, rotate: -6 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ type: "spring", stiffness: 300, damping: 14 }}
                    className="mb-1 text-xl font-black text-pink-300 drop-shadow-[0_0_12px_rgba(244,114,182,0.8)] sm:text-3xl"
                  >
                    {label}
                  </motion.p>
                )}
              </AnimatePresence>

              {counting ? (
                <motion.p
                  className="whitespace-nowrap font-black tabular-nums leading-none text-transparent"
                  style={{
                    fontSize,
                    backgroundImage: "linear-gradient(180deg, #fffbeb 0%, #fde68a 40%, #f59e0b 75%, #b45309 100%)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    filter: "drop-shadow(0 0 18px rgba(251,191,36,0.65)) drop-shadow(0 4px 0 #78350f)",
                  }}
                  animate={stage === "pum" ? { scale: [1, 1.3, 1.04] } : stage === "final" ? { scale: [1.04, 1.08, 1.04] } : { scale: 1 }}
                  transition={stage === "final" ? { duration: 1.2, repeat: Infinity } : { duration: 0.6 }}
                >
                  {formatter.format(value)}
                </motion.p>
              ) : (
                <div className="flex gap-2 sm:gap-3">
                  {["❤️", "💎", "🪙"].map((e) => (
                    <span
                      key={e}
                      className="flex h-20 w-16 items-center justify-center rounded-xl border-2 border-amber-300/70 bg-black/50 text-4xl sm:h-24 sm:w-20 sm:text-5xl"
                    >
                      {e}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <Bulbs fast={stage === "contando" || stage === "pum"} />
          </div>

          {stage === "palanca" && (
            <button
              type="button"
              onClick={pull}
              aria-label="Jalar la palanca"
              className="absolute right-1 top-1/2 flex h-40 w-12 -translate-y-1/2 flex-col items-center sm:right-3"
            >
              <motion.span
                className="flex flex-col items-center"
                style={{ originY: 1 }}
                animate={lever ? { scaleY: [1, -0.6, 1] } : { rotate: [0, -4, 0] }}
                transition={lever ? { duration: 0.6 } : { duration: 1.2, repeat: Infinity }}
              >
                <span className="h-9 w-9 rounded-full bg-gradient-to-br from-red-400 to-red-700 shadow-[0_0_14px_rgba(248,113,113,0.8)]" />
                <span className="h-20 w-2 rounded bg-gradient-to-b from-zinc-200 to-zinc-500" />
              </motion.span>
              <span className="h-5 w-8 rounded-md bg-zinc-600" />
            </button>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {stage === "pum" && (
          <motion.p
            className="pointer-events-none fixed inset-x-0 top-1/3 z-50 text-center text-7xl font-black text-white drop-shadow-[0_6px_0_#be123c] sm:text-[9rem]"
            initial={{ scale: 3, opacity: 0, rotate: -12 }}
            animate={{ scale: 1, opacity: [0, 1, 1, 0], rotate: -6 }}
            transition={{ duration: 1.6, times: [0, 0.15, 0.7, 1] }}
          >
            ¡PUM!
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-8 min-h-[9rem]">
        {stage === "palanca" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <p className="mb-4 text-lg text-white/85">
              El gusómetro se quedó chiquito. Vamos a necesitar la máquina grande.
            </p>
            <button type="button" onClick={pull} className="btn-ofrenda" disabled={lever}>
              🎰 Jalar la palanca
            </button>
          </motion.div>
        )}
        {stage === "final" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="ofrenda-card px-6 py-6"
          >
            <p className="text-2xl font-black text-white sm:text-3xl">Así de mucho te amo 💕</p>
            <p className="mt-2 text-base text-white/80 sm:text-lg">
              Un millón de millones… y la máquina se quedó corta otra vez.
            </p>
            <button type="button" onClick={onRestart} className="btn-ofrenda mt-5">
              Medir otra vez
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
