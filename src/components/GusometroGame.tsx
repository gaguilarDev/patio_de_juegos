"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LoveMeter from "./games/LoveMeter";
import JackpotCounter from "./shared/JackpotCounter";

export default function GusometroGame() {
  const [stage, setStage] = useState<"medidor" | "jackpot">("medidor");
  const [round, setRound] = useState(0);

  const handleBroken = useCallback(() => setStage("jackpot"), []);
  const handleRestart = useCallback(() => {
    setRound((r) => r + 1);
    setStage("medidor");
  }, []);

  return (
    <div className="relative flex min-h-screen items-center justify-center pb-12 pt-24 sm:px-10 sm:py-16">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${stage}-${round}`}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.6 }}
          className="w-full"
        >
          {stage === "medidor" ? (
            <LoveMeter onBroken={handleBroken} />
          ) : (
            <JackpotCounter onRestart={handleRestart} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
