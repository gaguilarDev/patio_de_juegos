"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { playAlarm, playCrack, playPop, unlockAudio } from "@/lib/casinoSounds";

type LoveMeterProps = {
  onBroken: () => void;
};

const STEP = 0.045;
const DECAY_PER_SECOND = 0.05;
const IDLE_MS = 900;

const SEGMENTS = [
  { label: "Poquito", color: "#60a5fa" },
  { label: "Harto", color: "#a78bfa" },
  { label: "Muchísimo", color: "#f472b6" },
  { label: "Nanchísimo", color: "#f43f5e" },
];

const MOODS = [
  { until: 0.01, text: "Toca el corazón para empezar" },
  { until: 0.25, text: "Calentando motores…" },
  { until: 0.5, text: "Esto va en serio 😳" },
  { until: 0.75, text: "Cuidado, se está calentando 🔥" },
  { until: 1.01, text: "¡No aguanta más! ¡Sigue, sigue!" },
];

function arcPath(from: number, to: number, r: number) {
  const a0 = Math.PI * (1 - from);
  const a1 = Math.PI * (1 - to);
  const round = (n: number) => Math.round(n * 100) / 100;
  const x0 = round(120 + r * Math.cos(a0));
  const y0 = round(120 - r * Math.sin(a0));
  const x1 = round(120 + r * Math.cos(a1));
  const y1 = round(120 - r * Math.sin(a1));
  return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
}

type Floater = { id: number; x: number; emoji: string };

export default function LoveMeter({ onBroken }: LoveMeterProps) {
  const [level, setLevel] = useState(0);
  const [phase, setPhase] = useState<"medir" | "alarma" | "roto">("medir");
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [taps, setTaps] = useState(0);
  const levelRef = useRef(0);
  const lastTapRef = useRef(0);
  const phaseRef = useRef(phase);
  const idRef = useRef(0);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (
        phaseRef.current === "medir" &&
        levelRef.current > 0 &&
        now - lastTapRef.current > IDLE_MS
      ) {
        levelRef.current = Math.max(0, levelRef.current - DECAY_PER_SECOND * dt);
        setLevel(levelRef.current);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (phase !== "alarma") return;
    playAlarm();
    const crack = setTimeout(() => {
      playCrack();
      setPhase("roto");
    }, 1100);
    return () => clearTimeout(crack);
  }, [phase]);

  useEffect(() => {
    if (phase !== "roto") return;
    const done = setTimeout(onBroken, 2300);
    return () => clearTimeout(done);
  }, [phase, onBroken]);

  const tap = () => {
    if (phase !== "medir") return;
    unlockAudio();
    lastTapRef.current = performance.now();
    levelRef.current = Math.min(1, levelRef.current + STEP);
    setLevel(levelRef.current);
    setTaps((t) => t + 1);
    playPop(levelRef.current);

    const id = ++idRef.current;
    const emojis = ["💕", "💖", "💗", "😍", "✨"];
    setFloaters((list) => [
      ...list,
      { id, x: Math.random() * 120 - 60, emoji: emojis[id % emojis.length] },
    ]);
    setTimeout(() => setFloaters((list) => list.filter((f) => f.id !== id)), 900);

    if (levelRef.current >= 1) setPhase("alarma");
  };

  const needle = phase === "medir" ? -90 + 180 * level : 100;
  const mood = MOODS.find((m) => level < m.until) ?? MOODS[MOODS.length - 1];
  const heartScale = 1 + level * 0.35;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 text-center">
      <motion.h1
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-1 text-4xl font-black text-white sm:text-5xl"
      >
        Gusómetro de Loff
      </motion.h1>
      <p className="mb-6 text-base text-white/80 sm:text-lg">
        Vamos a medir cuánto te amo. Toca el corazón rapidito.
      </p>

      <motion.div
        className="ofrenda-card w-full px-5 pb-6 pt-6"
        animate={
          phase === "alarma"
            ? { x: [0, -10, 10, -8, 8, -5, 5, 0], rotate: [0, -2, 2, -1, 1, 0] }
            : { x: 0, rotate: 0 }
        }
        transition={phase === "alarma" ? { duration: 0.35, repeat: 3 } : {}}
      >
        <div className="relative mx-auto w-full max-w-[300px]">
          <svg viewBox="0 0 240 140" className="w-full overflow-visible">
            {SEGMENTS.map((s, i) => (
              <path
                key={s.label}
                d={arcPath(i / 4 + 0.008, (i + 1) / 4 - 0.008, 100)}
                stroke={s.color}
                strokeWidth={22}
                fill="none"
                strokeLinecap="butt"
                opacity={level >= i / 4 || phase !== "medir" ? 1 : 0.3}
              />
            ))}
            <motion.g
              style={{ originX: 0.5, originY: 1 }}
              animate={
                phase === "medir"
                  ? { rotate: needle }
                  : { rotate: [needle, 96, 104, 98, 100] }
              }
              transition={
                phase === "medir"
                  ? { type: "spring", stiffness: 220, damping: 18 }
                  : { duration: 0.6, repeat: Infinity }
              }
            >
              <line x1={120} y1={120} x2={120} y2={30} stroke="white" strokeWidth={5} strokeLinecap="round" />
            </motion.g>
            <circle cx={120} cy={120} r={11} fill="white" />
            <circle cx={120} cy={120} r={5} fill="#f43f5e" />
          </svg>
          <div className="mt-1 flex justify-between px-1 text-[0.68rem] font-semibold uppercase tracking-wide text-white/70">
            {SEGMENTS.map((s) => (
              <span key={s.label}>{s.label}</span>
            ))}
          </div>

          <AnimatePresence>
            {phase === "roto" && (
              <motion.svg
                viewBox="0 0 240 140"
                className="pointer-events-none absolute inset-0 w-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <path
                  d="M120 20 L108 50 L130 66 L112 92 L126 112 M108 50 L82 58 M130 66 L160 60 L176 78 M112 92 L88 104"
                  stroke="white"
                  strokeWidth={2.5}
                  fill="none"
                  strokeLinejoin="round"
                />
              </motion.svg>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-4 min-h-8 text-lg font-bold leading-tight text-white">
          {phase === "medir" && mood.text}
          {phase === "alarma" && (
            <motion.span
              className="text-red-300"
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 0.3, repeat: Infinity }}
            >
              ⚠️ ¡SOBRECARGA! ⚠️
            </motion.span>
          )}
          {phase === "roto" && (
            <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} className="text-amber-200">
              💥 ¡Se rompió el gusómetro! 💥
            </motion.span>
          )}
        </div>
        <p className="text-sm text-white/60">
          {phase === "roto"
            ? "Se quedó chiquito para medir esto…"
            : `${Math.round(level * 100)}% · ${taps} toques`}
        </p>
      </motion.div>

      <div className="relative mt-8 flex h-44 w-44 items-center justify-center">
        <AnimatePresence>
          {floaters.map((f) => (
            <motion.span
              key={f.id}
              className="pointer-events-none absolute text-3xl"
              initial={{ y: 0, x: 0, opacity: 1, scale: 0.6 }}
              animate={{ y: -130, x: f.x, opacity: 0, scale: 1.3 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            >
              {f.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
        <motion.button
          type="button"
          onPointerDown={tap}
          disabled={phase !== "medir"}
          aria-label="Tocar el corazón"
          className="select-none text-[7.5rem] leading-none drop-shadow-[0_0_30px_rgba(244,63,94,0.7)] disabled:opacity-60"
          style={{ touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}
          animate={{ scale: phase === "medir" ? [heartScale, heartScale * 1.06, heartScale] : 0.9 }}
          transition={{ duration: 0.8 - level * 0.45, repeat: Infinity }}
          whileTap={{ scale: heartScale * 0.85 }}
        >
          ❤️
        </motion.button>
      </div>
    </div>
  );
}
