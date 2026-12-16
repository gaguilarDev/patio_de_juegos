"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import MusicPlayer from "../shared/MusicPlayer";

type Cell = { r: number; c: number };

type WordSearchGameProps = {
  onComplete: () => void;
};

const GRID = [
  "LMDKGEMBKTHEB",
  "LPUHFRONTFSLU",
  "ZGTDIKGADNAPD",
  "SODGBQWNGZSKH",
  "RYYSXVYICBWRH",
  "WNYSERYVDZOEK",
  "DKIRNNBEVMWHE",
  "HESCOMBRARXHD",
  "ROIDOGUSDBHRQ",
  "DNNRFUGALETET",
  "ZNANCHARANDAY",
  "WTAEAZIISWCGW",
  "UUFCDKOONRETE",
].map((row) => row.split(""));

const WORDS = [
  { id: "NAN", label: "Nan" },
  { id: "NANCHARANDA", label: "Nancharanda" },
  { id: "ESCOMBRAR", label: "Escombrar" },
  { id: "TETELA", label: "Tetela" },
  { id: "ANIVERSARIO", label: "Aniversario" },
  { id: "GUS", label: "Gus" },
  { id: "AMOR", label: "Amor" },
  { id: "ETERNO", label: "Eterno" },
  { id: "PANDA", label: "Panda" },
  { id: "MORAT", label: "Morat" },
] as const;

const PATHS: Record<(typeof WORDS)[number]["id"], string[]> = {
  NAN: ["3,7", "2,7", "1,7"],
  NANCHARANDA: [
    "10,1",
    "10,2",
    "10,3",
    "10,4",
    "10,5",
    "10,6",
    "10,7",
    "10,8",
    "10,9",
    "10,10",
    "10,11",
  ],
  ESCOMBRAR: ["7,1", "7,2", "7,3", "7,4", "7,5", "7,6", "7,7", "7,8", "7,9"],
  TETELA: ["9,12", "9,11", "9,10", "9,9", "9,8", "9,7"],
  ANIVERSARIO: [
    "2,7",
    "3,7",
    "4,7",
    "5,7",
    "6,7",
    "7,7",
    "8,7",
    "9,7",
    "10,7",
    "11,7",
    "12,7",
  ],
  GUS: ["8,5", "8,6", "8,7"],
  AMOR: ["7,8", "6,9", "5,10", "4,11"],
  ETERNO: ["12,12", "12,11", "12,10", "12,9", "12,8", "12,7"],
  PANDA: ["2,11", "2,10", "2,9", "2,8", "2,7"],
  MORAT: ["7,5", "8,4", "9,3", "10,2", "11,1"],
};

function straightLine(a: Cell, b: Cell): Cell[] | null {
  const dr = b.r - a.r;
  const dc = b.c - a.c;
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  const stepR = dr === 0 ? 0 : dr / steps;
  const stepC = dc === 0 ? 0 : dc / steps;
  return Array.from({ length: steps + 1 }, (_, i) => ({
    r: a.r + stepR * i,
    c: a.c + stepC * i,
  }));
}

export default function WordSearchGame({ onComplete }: WordSearchGameProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<Cell | null>(null);
  const draftRef = useRef<Cell[] | null>(null);
  const doneRef = useRef(false);
  const [draft, setDraft] = useState<Cell[] | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [foundCells, setFoundCells] = useState<Set<string>>(new Set());

  const readCell = (x: number, y: number): Cell | null => {
    const node = document.elementFromPoint(x, y)?.closest("[data-cell]");
    if (!node) return null;
    return {
      r: Number(node.getAttribute("data-r")),
      c: Number(node.getAttribute("data-c")),
    };
  };

  const remember = (line: Cell[] | null) => {
    draftRef.current = line;
    setDraft(line);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (doneRef.current) return;
    const cell = readCell(event.clientX, event.clientY);
    if (!cell) return;
    anchorRef.current = cell;
    remember([cell]);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The gesture still tracks from the grid if capture is unavailable.
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!anchorRef.current) return;
    const cell = readCell(event.clientX, event.clientY);
    if (!cell) return;
    remember(straightLine(anchorRef.current, cell));
  };

  const finish = () => {
    const line = draftRef.current;
    anchorRef.current = null;
    remember(null);
    if (!line || line.length < 2 || doneRef.current) return;

    const chosen = line.map((cell) => `${cell.r},${cell.c}`);
    const match = WORDS.find((word) => {
      if (found.includes(word.id)) return false;
      const path = PATHS[word.id];
      if (chosen.length !== path.length) return false;
      const forward = chosen.every((cell, index) => cell === path[index]);
      const backward = chosen.every(
        (cell, index) => cell === path[path.length - 1 - index],
      );
      return forward || backward;
    });
    if (!match) return;

    const next = [...found, match.id];
    setFound(next);
    setFoundCells((prev) => {
      const cells = new Set(prev);
      line.forEach((cell) => cells.add(`${cell.r},${cell.c}`));
      return cells;
    });

    if (next.length === WORDS.length) {
      doneRef.current = true;
      window.setTimeout(onComplete, 900);
    }
  };

  const draftKeys = new Set(draft?.map((cell) => `${cell.r},${cell.c}`));

  return (
    <div className="flex w-full flex-col sm:min-h-screen items-center justify-center">
      <MusicPlayer audioSrc="/music/background5.mp3" autoPlay={true} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-3xl"
      >
        <div className="mb-6 text-center sm:mb-8">
          <p className="mb-2 text-xs uppercase tracking-[0.32em] text-amber-200/80">
            27 de noviembre
          </p>
          <h1 className="font-script text-5xl text-amber-50 sm:text-7xl">
            Vuelve un beso
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-amber-50/80 sm:text-lg">
            Busca las diez palabras. Van en horizontal, vertical o diagonal, se
            cruzan y valen en cualquier sentido.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[auto_16rem]">
          <div className="rounded-[1.6rem] border border-amber-100/20 bg-[#12080c]/75 p-2 shadow-2xl backdrop-blur-md sm:p-4">
            <div
              ref={gridRef}
              className="grid touch-none select-none gap-0.5 sm:gap-1"
              style={{
                gridTemplateColumns: `repeat(${GRID[0].length}, minmax(0, 1fr))`,
              }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={finish}
              onPointerCancel={finish}
            >
              {GRID.map((row, r) =>
                row.map((letter, c) => {
                  const key = `${r},${c}`;
                  const isFound = foundCells.has(key);
                  const isDraft = draftKeys.has(key);
                  return (
                    <span
                      key={key}
                      data-cell
                      data-r={r}
                      data-c={c}
                      className={`flex aspect-square items-center justify-center rounded-md text-xs font-semibold sm:text-base ${
                        isFound
                          ? "bg-amber-200 text-[#2a2118]"
                          : isDraft
                            ? "bg-indigo-200/90 text-[#1c1433]"
                            : "bg-white/10 text-amber-50"
                      }`}
                    >
                      {letter}
                    </span>
                  );
                }),
              )}
            </div>
          </div>

          <aside className="rounded-[1.6rem] border border-amber-100/20 bg-[#12080c]/75 p-5 backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">
              {found.length} de {WORDS.length}
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 lg:grid-cols-1">
              {WORDS.map((word) => {
                const isFound = found.includes(word.id);
                return (
                  <li
                    key={word.id}
                    className={`font-serif text-lg sm:text-xl ${
                      isFound
                        ? "text-amber-200/50 line-through"
                        : "text-amber-50"
                    }`}
                  >
                    {word.label}
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-amber-50/60">
              Cuando las tengas todas, se abre la carta.
            </p>
          </aside>
        </div>
      </motion.div>
    </div>
  );
}
