"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useTransitionContext } from "@/components/providers/TransitionProvider";

const EASE = [0.76, 0, 0.24, 1];

export default function GlobalTransition() {
  const { isTransitioning, transitionText, direction } = useTransitionContext();
  const label = String(transitionText || "").replace(/^[•\s]+/, "");

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          key="page-turn"
          aria-hidden="true"
          initial={{ y: direction === "down" ? "104%" : "-104%", borderTopLeftRadius: "50% 8vh", borderTopRightRadius: "50% 8vh" }}
          animate={{ y: "0%", borderTopLeftRadius: "0% 0vh", borderTopRightRadius: "0% 0vh", transition: { duration: 0.8, ease: EASE } }}
          exit={{ y: direction === "down" ? "-104%" : "104%", borderBottomLeftRadius: "50% 8vh", borderBottomRightRadius: "50% 8vh", transition: { duration: 0.8, ease: EASE } }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-4 bg-ink text-ground dark:bg-[#2c221b] dark:text-ink"
        >
          <motion.span
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.15, duration: 0.5, ease: "easeOut" }}
            className="display px-6 text-center text-[clamp(3rem,12vw,9rem)] font-light italic leading-none text-vermilion-bright"
          >
            {label}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
