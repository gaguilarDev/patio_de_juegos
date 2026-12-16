"use client";

import { useState } from "react";
import { themes } from "@/config/themes";
import { useTheme } from "./ThemeProvider";

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const current = themes.find((item) => item.id === theme) ?? themes[0];

  return (
    <div className="absolute right-2 top-9 z-50 flex sm:fixed flex-col items-end">
      <button
        type="button"
        className={`rounded-full p-3 text-white backdrop-blur-sm transition-all duration-300 ${
          open ? "bg-white/20" : "bg-white/10 hover:bg-white/20"
        }`}
        aria-label={`Tema: ${current.label}`}
        aria-expanded={open}
        aria-controls="selector-tema"
        onClick={() => setOpen((value) => !value)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M12 4a8 8 0 010 16V4z" fill="currentColor" />
        </svg>
      </button>
      {open ? (
        <div id="selector-tema" className="ofrenda-card mt-3 w-64 p-4">
          <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-amber-200/80">
            Tema del patio
          </p>
          <p className="relative mt-1 text-sm text-amber-50/70">
            Cada ocasión se queda guardada.
          </p>
          <div className="relative mt-3 space-y-2">
            {themes.map((item) => {
              const selected = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setTheme(item.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left ${
                    selected ? "bg-white/15" : "hover:bg-white/10"
                  }`}
                >
                  <span className="text-2xl" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <span>
                    <span className="block font-semibold text-amber-50">
                      {item.label}
                    </span>
                    <span className="block text-xs text-amber-50/60">
                      {item.detail}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
