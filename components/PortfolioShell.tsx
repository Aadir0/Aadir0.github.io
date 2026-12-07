"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { StickmanMode } from "@/components/stickman/StickmanMode";
import type { NotebookSectionId } from "@/components/stickman/NotebookNavigation";
import { MODERN_GAMES } from "@/data/modernProjects";

export function PortfolioShell() {
  const [hydrated, setHydrated] = useState(false);
  const [sharedSection, setSharedSection] =
    useState<NotebookSectionId>("about");
  const [sharedProjectId, setSharedProjectId] = useState<string>(
    MODERN_GAMES[0].id
  );
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="mode-paper"
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.25 }}
      >
        <StickmanMode
          initialSection={sharedSection}
          selectedProjectId={sharedProjectId}
          onSelectProject={setSharedProjectId}
          onSectionChange={setSharedSection}
        />
      </motion.div>
    </AnimatePresence>
  );
}