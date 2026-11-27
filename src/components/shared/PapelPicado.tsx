"use client";

import { getTheme } from "@/config/themes";
import { useTheme } from "./ThemeProvider";

const FLAGS = [
  "#e85d04",
  "#9d0208",
  "#7b2cbf",
  "#ffb703",
  "#c9184a",
  "#fb8500",
];

const BULBS = [
  "#e63946",
  "#2d6a4f",
  "#e9c46a",
  "#f8f4e8",
  "#c1121f",
  "#40916c",
];

export default function PapelPicado() {
  const { theme } = useTheme();
  const banner = getTheme(theme).banner;

  if (banner === "luces") {
    return (
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-30 h-10"
        aria-hidden="true"
      >
        <div className="absolute inset-x-0 top-2 h-px bg-white/70" />
        <div className="flex h-full">
          {Array.from({ length: 28 }, (_, index) => (
            <span key={index} className="relative flex-1">
              <span
                className="luz absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 rounded-full"
                style={{
                  background: BULBS[index % BULBS.length],
                  boxShadow: `0 0 10px ${BULBS[index % BULBS.length]}`,
                  animationDelay: `${(index % 5) * 0.18}s`,
                }}
              />
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-30 flex h-7"
      aria-hidden="true"
    >
      {Array.from({ length: 24 }, (_, index) => (
        <span
          key={index}
          className="h-full flex-1"
          style={{
            background: FLAGS[index % FLAGS.length],
            clipPath: "polygon(0 0, 100% 0, 100% 58%, 50% 100%, 0 58%)",
          }}
        />
      ))}
    </div>
  );
}
