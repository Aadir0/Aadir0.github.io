"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
  const [isThrowing, setIsThrowing] = useState(false);
  const [combatOutcome, setCombatOutcome] = useState<CombatOutcome>("none");
  const [restoreCountdown, setRestoreCountdown] = useState<number | null>(null);
  const [stickmanHp, setStickmanHp] = useState(MAX_DUEL_HP);
  const [playerHp, setPlayerHp] = useState(MAX_DUEL_HP);
  const [annotation, setAnnotation] = useState<AnnotationPayload | null>(null);
  const [writingActive, setWritingActive] = useState(false);
  const [stickmanEvent, setStickmanEvent] =
    useState<StickmanExternalEvent | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const destructibleRef = useRef<DestructibleNotebookHandle>(null);

  const selectedProjectId = controlledProjectId ?? localProjectId;
  const handleSelectProject = (id: string) => {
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

  useEffect(() => {
    if (initialSection === "about") return;
    const el = document.getElementById(`notebook-${initialSection}`);
    if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
  }, [initialSection]);

  useEffect(() => {
    const ids: NotebookSectionId[] = [
      "about",
      "stack",
      "projects",
      "contributions",
      "contact",
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const raw = entry.target.id.replace(
              "notebook-",
              ""
            ) as NotebookSectionId;
            setActiveSection(raw);
            onSectionChange?.(raw);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );

    for (const id of ids) {
      const el = document.getElementById(`notebook-${id}`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [onSectionChange]);

  useEffect(() => {
    const onScroll = () => {
      setAnnotation(null);
      setWritingActive(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Automatically restore letters smoothly when thrown stickman lands
  useEffect(() => {
    if (isThrowing || hasSword || combatOutcome !== "none") return;
    const timer = window.setTimeout(() => {
      destructibleRef.current?.restoreAll();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [isThrowing, hasSword, combatOutcome]);

  // Handle Victory (10s countdown) & Defeat (4.5s beat) notebook restoration
  useEffect(() => {
    if (combatOutcome === "none") {
      setRestoreCountdown(null);
      return;
    }

    if (combatOutcome === "stickman-won") {
      setRestoreCountdown(10);
      const interval = window.setInterval(() => {
        setRestoreCountdown((prev) => {
          if (prev === null || prev <= 1) {
            window.clearInterval(interval);
            return null;
          }
          return prev - 1;
        });
      }, 1000);

      const timer = window.setTimeout(() => {
        destructibleRef.current?.restoreAll(() => {
          setCombatOutcome("none");
          setHasSword(false);
        });
      }, 10000);

      return () => {
        window.clearInterval(interval);
        window.clearTimeout(timer);
      };
    }

    if (combatOutcome === "user-won") {
      const timer = window.setTimeout(() => {
        destructibleRef.current?.restoreAll(() => {
          setCombatOutcome("none");
          setHasSword(false);
        });
      }, 4500);

      return () => window.clearTimeout(timer);
    }
  }, [combatOutcome]);

  const handleNavigate = (
    id: NotebookSectionId,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    setActiveSection(id);
    onSectionChange?.(id);
    setAnnotation(null);
    setWritingActive(false);
    const el = document.getElementById(`notebook-${id}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    const rect = e.currentTarget.getBoundingClientRect();
    setStickmanEvent({
      type: "nav-click",
      targetX: rect.left + rect.width * 0.5,
      targetY: rect.bottom,
    });
  };

  const handleExitCombat = useCallback(() => {
    if (destructibleRef.current) {
      destructibleRef.current.restoreAll(() => {
        setCombatOutcome("none");
        setHasSword(false);
      });
    } else {
      setCombatOutcome("none");
      setHasSword(false);
    }
  }, []);

  // Zero-re-render imperative screen shake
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
      setAnnotation(payload);
      setWritingActive(false);
      setStickmanEvent({
        type: "annotate-item",
        annotation: payload,
      });
    },
    [hasSword]
  );

  const handleClearAnnotate = useCallback(() => {
    setAnnotation(null);
    setWritingActive(false);
    setStickmanEvent({ type: "clear-annotate" });
  }, []);

  const handleHpChange = useCallback((sHp: number, pHp: number) => {
    setStickmanHp(sHp);
    setPlayerHp(pHp);
  }, []);

  const hideCursorForDuel = hasSword && combatOutcome === "none";

  return (
    <div
      ref={rootRef}
      className={`stickman-mode-root ruled-paper-bg relative min-h-screen text-[#25221F] transition-transform duration-75 ${
        hideCursorForDuel ? "cursor-none" : ""
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 bottom-0 left-6 hidden w-px bg-[#D97736]/25 lg:block xl:left-16"
      />

      <NotebookNavigation
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
        <NotebookAbout
          onAnnotate={handleAnnotate}
          onClearAnnotate={handleClearAnnotate}
        />

        <NotebookStack
          onInspectTech={(label, description, targetX) => {
            setAnnotation(null);
            setWritingActive(false);
            setStickmanEvent({
              type: "inspect-tech",
              label,
              description,
              targetX,
            });
          }}
          onClearTech={() => setStickmanEvent({ type: "clear-tech" })}
        />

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

        <NotebookContributions
          onCellHover={(label) =>
            setStickmanEvent({ type: "inspect-contrib", label })
          }
        />

        <NotebookContact
          onReachContact={() => setStickmanEvent({ type: "wave-goodbye" })}
        />
      </main>

      <DestructibleNotebookLayer
        ref={destructibleRef}
        active={hasSword || isThrowing}
      />

      <BluePenAnnotations
        annotation={annotation}
        writingActive={writingActive}
      />

      <SwordEasterEgg
        pickedUp={hasSword}
        onPickupChange={(picked) => {
          if (picked) {
            setAnnotation(null);
            setWritingActive(false);
            setCombatOutcome("none");
            setStickmanHp(MAX_DUEL_HP);
            setPlayerHp(MAX_DUEL_HP);
            setHasSword(true);
          } else {
            handleExitCombat();
          }
        }}
        outcome={combatOutcome}
        restoreCountdown={restoreCountdown}
        stickmanHp={stickmanHp}
        playerHp={playerHp}
        maxHp={MAX_DUEL_HP}
      />

      <StickmanController
        hasSword={hasSword}
        externalEvent={stickmanEvent}
        onSlashAt={(x, y, radius, dirX) =>
          destructibleRef.current?.slashAt(x, y, radius, dirX)
        }
        onCombatOutcome={(o) => setCombatOutcome(o)}
        onHpChange={handleHpChange}
        onThrowStateChange={setIsThrowing}
        onWritingChange={setWritingActive}
        onScreenShake={handleTriggerShake}
        onExitCombat={handleExitCombat}
      />
    </div>
  );
}
