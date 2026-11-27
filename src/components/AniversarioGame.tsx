"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import WordSearchGame from "./games/WordSearchGame";
import AniversarioLetter from "./shared/AniversarioLetter";

const ANIM_DURATION = 2;

export default function AniversarioGame() {
  const [showLetter, setShowLetter] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleGameComplete = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setShowLetter(true);
    }, ANIM_DURATION * 1000);
  };

  return (
    <div className="relative flex min-h-screen items-start px-4 pb-16 pt-24 sm:px-10">
      {!showLetter ? (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: isTransitioning ? 0 : 1 }}
          transition={{ duration: ANIM_DURATION }}
          className="w-full"
        >
          <WordSearchGame onComplete={handleGameComplete} />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: ANIM_DURATION }}
          className="w-full"
        >
          <AniversarioLetter />
        </motion.div>
      )}
    </div>
  );
}
