"use client";

import React, { useEffect, useState } from "react";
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
import { StickmanController } from "./StickmanController";
import { SwordEasterEgg } from "./SwordEasterEgg";
import type { StickmanExternalEvent } from "./types";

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
  const [stickmanEvent, setStickmanEvent] =
    useState<StickmanExternalEvent | null>(null);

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

  // Scroll to initial section when switching from Original Mode
  useEffect(() => {
    if (initialSection === "about") return;
    const el = document.getElementById(`notebook-${initialSection}`);
    if (el) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, [initialSection]);

  // Observe visible sections to highlight active dock item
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
            const raw = entry.target.id.replace("notebook-", "") as NotebookSectionId;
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

  const handleNavigate = (
    id: NotebookSectionId,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    setActiveSection(id);
    onSectionChange?.(id);
    const el = document.getElementById(`notebook-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setStickmanEvent({
      type: "nav-click",
      targetX: rect.left + rect.width * 0.5,
      targetY: rect.bottom,
    });
  };

  return (
    <div
      className={`stickman-mode-root ruled-paper-bg relative min-h-screen text-[#25221F] ${
        hasSword ? "cursor-none" : ""
      }`}
    >
      {/* Subtle vertical red notebook margin line on wider screens */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 bottom-0 left-6 hidden w-px bg-[#D97736]/25 lg:block xl:left-16"
      />

      <NotebookNavigation
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8">
        <NotebookAbout />

        <NotebookStack
          onInspectTech={(label, targetX) =>
            setStickmanEvent({ type: "inspect-tech", label, targetX })
          }
          onClearInspect={() => setStickmanEvent({ type: "clear-inspect" })}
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

      <SwordEasterEgg pickedUp={hasSword} onPickupChange={setHasSword} />

      <StickmanController
        hasSword={hasSword}
        externalEvent={stickmanEvent}
        onExitCombat={() => setHasSword(false)}
      />
    </div>
  );
}
