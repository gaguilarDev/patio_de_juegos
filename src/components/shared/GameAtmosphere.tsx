"use client";

import { getTheme } from "@/config/themes";
import AmbientScene from "./AmbientScene";
import PapelPicado from "./PapelPicado";
import { useTheme } from "./ThemeProvider";

export default function GameAtmosphere() {
  const { theme } = useTheme();
  const altar = getTheme(theme).altar;

  return (
    <>
      {altar ? (
        <>
          <div
            className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center"
            style={{ backgroundImage: "url(/ofrenda/altar.jpg)" }}
            aria-hidden="true"
          />
          <div className="pointer-events-none fixed inset-0 z-0 bg-[#12080c]/55" />
        </>
      ) : null}
      <AmbientScene />
      <PapelPicado />
    </>
  );
}
