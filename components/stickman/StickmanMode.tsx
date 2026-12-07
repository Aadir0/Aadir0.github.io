"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  MODERN_GAMES,
  MODERN_PROJECTS,
  type ModernProjectEntry,
} from "@/data/modernProjects";
import { fetchPortfolioRepositories } from "@/lib/githubRepos";
import {
  NotebookNavigation,
  type NotebookSectionId,
} from "./NotebookNavigation";
import { NotebookAbout } from "./NotebookAbout";
import { NotebookStack } from "./NotebookStack";
import { NotebookProjects } from "./NotebookProjects";
import { NotebookContributions } from "./NotebookContributions";
import { NotebookContact } from "./NotebookContact";
import { MAX_DUEL_HP, StickmanController } from "./StickmanController";
import { SwordEasterEgg } from "./SwordEasterEgg";
import {
  DestructibleNotebookLayer,
  type DestructibleNotebookHandle,
} from "./DestructibleNotebookLayer";
import { BluePenAnnotations } from "./BluePenAnnotations";
import type {
  AnnotationPayload,
  CombatOutcome,
  StickmanExternalEvent,
} from "./types";

interface StickmanModeProps {
  initialSection?: NotebookSectionId;
  selectedProjectId?: string;
  onSelectProject?: (id: string) => void;
  onSectionChange?: (id: NotebookSectionId) => void;
}

export function StickmanMode({
  initialSection = "about",
  selectedProjectId: controlledProjectId,
  onSelectProject,
  onSectionChange,
}: StickmanModeProps) {
  const [activeSection, setActiveSection] =
    useState<NotebookSectionId>(initialSection);
  const [gamesList, setGamesList] =
    useState<ModernProjectEntry[]>(MODERN_GAMES);
  const [projectsList, setProjectsList] =
    useState<ModernProjectEntry[]>(MODERN_PROJECTS);
  const [reposLoading, setReposLoading] = useState(true);
  const [localProjectId, setLocalProjectId] = useState(MODERN_GAMES[0].id);
  const [hasSword, setHasSword] = useState(false);
  const [darkPaper, setDarkPaper] = useState(false);
  const [isThrowing, setIsThrowing] = useState(false);
  const [hasDestroyed, setHasDestroyed] = useState(false);
  const [combatOutcome, setCombatOutcome] = useState<CombatOutcome>("none");
  const [stickmanHp, setStickmanHp] = useState(MAX_DUEL_HP);
  const [playerHp, setPlayerHp] = useState(MAX_DUEL_HP);

  const [pendingAnnotation, setPendingAnnotation] =
    useState<AnnotationPayload | null>(null);
  const [writingPos, setWritingPos] = useState<{ x: number; y: number } | null>(
    null
  );
  const [stickmanEvent, setStickmanEvent] =
    useState<StickmanExternalEvent | null>(null);

  const shouldReduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const destructibleRef = useRef<DestructibleNotebookHandle>(null);

  const selectedProjectId = controlledProjectId ?? localProjectId;
  const handleSelectProject = (id: string) => {
    if (id !== selectedProjectId && hasDestroyed) {
      destructibleRef.current?.restoreAll(() => setHasDestroyed(false));
    }
    setLocalProjectId(id);
    onSelectProject?.(id);
  };

  useEffect(() => {
    let active = true;
    fetchPortfolioRepositories().then(({ games, projects }) => {
      if (!active) return;
      setGamesList(games);
      setProjectsList(projects);
      setReposLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleNavigate = (
    id: NotebookSectionId,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    setActiveSection(id);
    onSectionChange?.(id);
    setPendingAnnotation(null);
    setWritingPos(null);
    if (hasDestroyed) {
      destructibleRef.current?.restoreAll(() => setHasDestroyed(false));
    } else {
      destructibleRef.current?.clearTargetsCache();
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setStickmanEvent({
      type: "nav-click",
      targetX: rect.left + rect.width * 0.5,
      targetY: rect.bottom,
    });
  };

  const handleResetNotebook = useCallback(() => {
    destructibleRef.current?.restoreAll(() => {
      setHasDestroyed(false);
      setCombatOutcome("none");
      setHasSword(false);
    });
  }, []);

  const handleExitCombat = useCallback(() => {
    setCombatOutcome("none");
    setHasSword(false);
  }, []);

  const handleTriggerShake = useCallback(() => {
    if (!rootRef.current) return;
    rootRef.current.style.transform = "translate3d(2px, -2px, 0)";
    window.setTimeout(() => {
      if (rootRef.current) rootRef.current.style.transform = "";
    }, 90);
  }, []);

  const handleAnnotate = useCallback(
    (payload: AnnotationPayload) => {
      if (hasSword) return;
      setPendingAnnotation(payload);
      setStickmanEvent({
        type: "annotate-item",
        annotation: payload,
      });
    },
    [hasSword]
  );

  const handleClearAnnotate = useCallback(() => {
    setPendingAnnotation(null);
    setWritingPos(null);
    setStickmanEvent({ type: "clear-annotate" });
  }, []);

  const handleHpChange = useCallback((sHp: number, pHp: number) => {
    setStickmanHp(sHp);
    setPlayerHp(pHp);
  }, []);

  const handleWritingChange = useCallback(
    (isWriting: boolean, pos?: { x: number; y: number }) => {
      if (isWriting && pos) {
        setWritingPos(pos);
      } else {
        setWritingPos(null);
      }
    },
    []
  );

  useEffect(() => {
    try {
      if (window.localStorage.getItem("stickman-dark-paper") === "1") {
        setDarkPaper(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleDarkPaper = () => {
    setDarkPaper((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("stickman-dark-paper", next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const hideCursorForDuel = hasSword && combatOutcome === "none";

  return (
    <div
      ref={rootRef}
      className={`stickman-mode-root relative flex min-h-screen flex-col overflow-x-hidden transition-colors duration-200 ${
        darkPaper
          ? "ruled-paper-dark text-[#E8E4DC] [&_h1]:!text-[#E8E4DC] [&_h2]:!text-[#E8E4DC] [&_h3]:!text-[#E8E4DC] [&_p]:!text-[#D6D1C8] [&_header]:!bg-[#2B2B2A]/90 [&_header]:!border-[#3C3B38]"
          : "ruled-paper-bg text-[#25221F]"
      } ${hideCursorForDuel ? "cursor-none" : ""}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 bottom-0 left-6 hidden w-px bg-[#D97736]/25 lg:block xl:left-16"
      />

      <NotebookNavigation
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 pb-24 sm:px-8">
        <AnimatePresence mode="wait">
          {activeSection === "about" && (
            <motion.div
              key="nb-about"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <NotebookAbout
                onAnnotate={handleAnnotate}
                onClearAnnotate={handleClearAnnotate}
              />
            </motion.div>
          )}

          {activeSection === "stack" && (
            <motion.div
              key="nb-stack"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <NotebookStack
                onInspectTech={(label, description, targetX) => {
                  setPendingAnnotation(null);
                  setWritingPos(null);
                  setStickmanEvent({
                    type: "inspect-tech",
                    label,
                    description,
                    targetX,
                  });
                }}
                onClearTech={() => setStickmanEvent({ type: "clear-tech" })}
              />
            </motion.div>
          )}

          {activeSection === "projects" && (
            <motion.div
              key="nb-projects"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <NotebookProjects
                games={gamesList}
                projects={projectsList}
                loading={reposLoading}
                selectedProjectId={selectedProjectId}
                onSelectProject={handleSelectProject}
                onInspectProject={(label, targetX) =>
                  setStickmanEvent({ type: "inspect-project", label, targetX })
                }
                onOpenDetails={() => setStickmanEvent({ type: "open-details" })}
                onAnnotate={handleAnnotate}
                onClearAnnotate={handleClearAnnotate}
              />
            </motion.div>
          )}

          {activeSection === "contributions" && (
            <motion.div
              key="nb-contributions"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <NotebookContributions
                onCellHover={(label) =>
                  setStickmanEvent({ type: "inspect-contrib", label })
                }
              />
            </motion.div>
          )}

          {activeSection === "contact" && (
            <motion.div
              key="nb-contact"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              <NotebookContact
                onReachContact={() => setStickmanEvent({ type: "wave-goodbye" })}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <DestructibleNotebookLayer
        ref={destructibleRef}
        active={hasSword || isThrowing || hasDestroyed}
        onDestroyedChange={setHasDestroyed}
      />

      <BluePenAnnotations
        text={writingPos && pendingAnnotation ? pendingAnnotation.text : null}
        pos={writingPos}
      />

      <SwordEasterEgg
        pickedUp={hasSword}
        onPickupChange={(picked) => {
          if (picked) {
            setPendingAnnotation(null);
            setWritingPos(null);
            setCombatOutcome("none");
            setStickmanHp(MAX_DUEL_HP);
            setPlayerHp(MAX_DUEL_HP);
            setHasSword(true);
          } else {
            handleExitCombat();
          }
        }}
        outcome={combatOutcome}
        hasDestroyed={hasDestroyed}
        onResetNotebook={handleResetNotebook}
        darkPaper={darkPaper}
        onToggleDarkPaper={toggleDarkPaper}
        stickmanHp={stickmanHp}
        playerHp={playerHp}
        maxHp={MAX_DUEL_HP}
      />

      <StickmanController
        hasSword={hasSword}
        darkPaper={darkPaper}
        externalEvent={stickmanEvent}
        onSlashAt={(x, y, radius, dirX) =>
          destructibleRef.current?.slashAt(x, y, radius, dirX)
        }
        onCombatOutcome={(o) => setCombatOutcome(o)}
        onHpChange={handleHpChange}
        onThrowStateChange={setIsThrowing}
        onWritingChange={handleWritingChange}
        onScreenShake={handleTriggerShake}
        onExitCombat={handleExitCombat}
      />
    </div>
  );
}
