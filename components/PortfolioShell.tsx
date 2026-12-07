"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ModernPortfolio } from "@/components/modern/ModernPortfolio";
import { StickmanMode } from "@/components/stickman/StickmanMode";
import type { NotebookSectionId } from "@/components/stickman/NotebookNavigation";
import {
  PortfolioModeToggle,
  type PortfolioUiMode,
} from "@/components/PortfolioModeToggle";
import { MODERN_GAMES } from "@/data/modernProjects";

const MODE_STORAGE_KEY = "portfolio-ui-mode";

export function PortfolioShell() {
  const [mode, setMode] = useState<PortfolioUiMode>("original");
  const [hydrated, setHydrated] = useState(false);
  const [sharedSection, setSharedSection] =
    useState<NotebookSectionId>("about");
  const [sharedProjectId, setSharedProjectId] = useState<string>(
    MODERN_GAMES[0].id
  );
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
      if (saved === "stickman" || saved === "original") {
        setMode(saved);
      }
    } catch {
      // Ignore storage access errors
    } finally {
      setHydrated(true);
    }
  }, []);

  const toggleMode = () => {
    setMode((prev) => {
      const next: PortfolioUiMode = prev === "original" ? "stickman" : "original";
      try {
        window.localStorage.setItem(MODE_STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  };

  return (
    <>
      {hydrated && <PortfolioModeToggle mode={mode} onToggle={toggleMode} />}

      <AnimatePresence mode="wait">
        {mode === "stickman" ? (
          <motion.div
            key="mode-stickman"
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
        ) : (
          <motion.div
            key="mode-original"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ModernPortfolio />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
