"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import MusicPlayer from "./MusicPlayer";

const LETTER = [
  "Nan,",
  "",
  "Hoy se cumple el año. El calendario volvió",
  "al veintisiete donde empezó todo.",
  "",
  "No te voy a hacer la lista de lo que eres.",
  "Eso se dice de frente, y esta vez no.",
  "Te dejo el aire, el sol, el sauce y el río.",
  "",
  "Léelo despacio.",
  "",
  "Gracias por conectar Tetela con Arequipa,",
  "por Nanpache, y por quedarte mientras",
  "un extraterrestre aprendía a vivir aquí.",
  "",
  "Este es el primer año. El que ya tiene casa.",
  "",
  "Gus",
];

const POEM = `Besa el aura que gime blandamente
las leves ondas que jugando riza;
el sol besa a la nube en Occidente
y de púrpura y oro la matiza;
la llama en derredor del tronco ardiente
por besar a otra llama se desliza,
y hasta el sauce, inclinándose a su peso,
al río que le besa, vuelve un beso.`;

export default function AniversarioLetter() {
  const [line, setLine] = useState(0);

  useEffect(() => {
    if (line >= LETTER.length) return;
    const timer = window.setTimeout(
      () => setLine((current) => current + 1),
      280,
    );
    return () => window.clearTimeout(timer);
  }, [line]);

  const letterDone = line >= LETTER.length;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center sm:px-4">
      <MusicPlayer audioSrc="/music/background5.mp3" autoPlay={true} />

      <motion.p
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-script mb-6 text-5xl text-amber-50 sm:text-7xl"
      >
        Un año
      </motion.p>

      <motion.article
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="w-full rounded-sm bg-[#f6f0e4] px-5 py-8 text-[#2a2118] shadow-2xl sm:px-12 sm:py-10"
      >
        <p className="text-pretty text-left font-serif text-lg leading-relaxed sm:text-xl">
          {LETTER.slice(0, line).map((text, index) =>
            text ? (
              <span key={index} className="sm:block">
                {text}{" "}
              </span>
            ) : (
              <span key={index} className="block h-[1lh]" />
            ),
          )}
          {letterDone ? null : (
            <motion.span
              aria-hidden="true"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="ml-0.5 inline-block h-5 w-1.5 translate-y-0.5 bg-[#2a2118]"
            />
          )}
        </p>

        {letterDone ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mx-auto my-8 h-px w-24 bg-[#2a2118]/25" />
            <p className="text-center font-serif text-sm uppercase tracking-[0.22em] text-[#2a2118]/60">
              Rima IX
            </p>
            <p className="mt-4 whitespace-pre-wrap text-center font-serif text-[min(1.125rem,4.3vw)] italic leading-relaxed">
              {POEM}
            </p>
            <p className="mt-6 text-center text-xs leading-relaxed text-[#2a2118]/55">
              Gustavo Adolfo Bécquer, Rima IX.
              <br />
              De Rimas.
            </p>
          </motion.div>
        ) : null}
      </motion.article>
    </div>
  );
}
