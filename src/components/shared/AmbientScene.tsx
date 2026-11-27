"use client";

import { getTheme } from "@/config/themes";
import MarigoldFall from "./MarigoldFall";
import SnowFall from "./SnowFall";
import { useTheme } from "./ThemeProvider";

export default function AmbientScene() {
  const { theme } = useTheme();
  const fall = getTheme(theme).fall;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="ambient-orb ambient-orb-pink" />
      <div className="ambient-orb ambient-orb-violet" />
      <div className="ambient-orb ambient-orb-amber" />
      {fall === "nieve" ? <SnowFall /> : <MarigoldFall />}
    </div>
  );
}
