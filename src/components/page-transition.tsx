"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { PropsWithChildren, useEffect } from "react";

export const PageTransition = ({ children }: PropsWithChildren) => {
  const pathname = usePathname();

  // Optional: ensure viewport is at top on route change
  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!prefersReduced) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);

  return (
    <MotionConfig
      transition={{
        type: "tween",
        ease: [0.22, 1, 0.36, 1],
        duration: 0.35,
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={pathname}
          className="min-h-[calc(100vh-3rem)]" // account for 12 header height
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
        >
          {children}
        </motion.main>
      </AnimatePresence>
    </MotionConfig>
  );
};