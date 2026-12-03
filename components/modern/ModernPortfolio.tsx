"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  FolderGit2,
  FolderTree,
  Gamepad2,
} from "lucide-react";
import OptionWheel from "@/components/modern/OptionWheel";
import BranchedMenu, {
  type BranchedMenuItem,
} from "@/components/modern/BranchedMenu";
import SlingButton from "@/components/modern/SlingButton";
import { TriangleCursor } from "@/components/modern/TriangleCursor";
import { ParticlesBackground } from "@/components/modern/ParticlesBackground";
import { Highlighter } from "@/components/modern/Highlighter";
import { TechText } from "@/components/modern/TechText";
import TechTextCanvas from "@/components/modern/TechTextCanvas";
import { ContributionsSection } from "@/components/modern/ContributionsSection";
import { FileStructureSidebar } from "@/components/modern/FileStructureSidebar";
import { Skeleton } from "@/components/modern/Skeleton";
import { GitHubIcon, LinkedInIcon } from "@/components/ui/BrandIcons";
import {
  MODERN_GAMES,
  MODERN_PROJECTS,
  type FileTreeNode,
  type ModernProjectEntry,
} from "@/data/modernProjects";
import { SOCIAL_LINKS } from "@/data/socialLinks";
import {
  fetchPortfolioRepositories,
  fetchRepositoryFileTree,
} from "@/lib/githubRepos";

const WHEEL_OPTIONS = [
  "About",
  "Stack",
  "Projects",
  "Contributions",
  "Contact",
] as const;
type ModernSection = (typeof WHEEL_OPTIONS)[number];

// Duplicated ring (10 items) keeps at least 2 options visible above and 2 below
// the centered option while looping cleanly across all 5 sections.
const WHEEL_RING_ITEMS = [...WHEEL_OPTIONS, ...WHEEL_OPTIONS];

const STACK_GROUPS = [
  {
    label: "Languages",
    items: ["C#", "C++", "C", "Java", "Go"],
  },
  {
    label: "Engine & Core",
    items: [
      "Unity",
      "Game Development",
      "Gameplay Programming",
      "Procedural Generation",
      "Multiplayer Development",
    ],
  },
  {
    label: "Tools & Environment",
    items: ["Git", "GitHub", "Blender", "Linux"],
  },
];

export function ModernPortfolio() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [wheelRingIndex, setWheelRingIndex] = useState<number>(0);
  const [gamesList, setGamesList] =
    useState<ModernProjectEntry[]>(MODERN_GAMES);
  const [projectsList, setProjectsList] =
    useState<ModernProjectEntry[]>(MODERN_PROJECTS);
  const [reposLoading, setReposLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    MODERN_GAMES[0].id
  );
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [heroFontSize, setHeroFontSize] = useState(54);

  useEffect(() => {
    const updateSize = () => {
      setHeroFontSize(window.innerWidth < 640 ? 40 : 54);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Staggered File Structure Sidebar state
  const [fileSidebarOpen, setFileSidebarOpen] = useState(false);
  const [sidebarTreeNodes, setSidebarTreeNodes] = useState<FileTreeNode[]>([]);
  const [sidebarTreeLoading, setSidebarTreeLoading] = useState(false);
  const [sidebarTreeError, setSidebarTreeError] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const wheelThrottleRef = useRef<number>(0);

  const activeSection: ModernSection = WHEEL_OPTIONS[activeIndex];
  // Lock background wheel only when an overlay/drawer (File Structure Sidebar) is open
  const isWheelLocked = fileSidebarOpen;

  // Automatically fetch GitHub repositories for Aadir0 on mount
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

  const selectSection = useCallback((idx: number) => {
    const normalized =
      ((idx % WHEEL_OPTIONS.length) + WHEEL_OPTIONS.length) %
      WHEEL_OPTIONS.length;
    setActiveIndex(normalized);
    setWheelRingIndex(normalized);
    setFileSidebarOpen(false);
    if (WHEEL_OPTIONS[normalized] !== "Projects") {
      setMobileShowDetail(false);
    }
  }, []);

  const stepOptionWheel = useCallback((delta: number) => {
    setWheelRingIndex((prev) => {
      const nextRing =
        (prev + delta + WHEEL_RING_ITEMS.length) % WHEEL_RING_ITEMS.length;
      const nextSecIdx = nextRing % WHEEL_OPTIONS.length;
      setActiveIndex(nextSecIdx);
      if (WHEEL_OPTIONS[nextSecIdx] !== "Projects") {
        setMobileShowDetail(false);
      }
      return nextRing;
    });
  }, []);

  // First-visit subtle auto-scroll introduction (once per session, yields immediately to user input)
  useEffect(() => {
    if (shouldReduceMotion) return;
    try {
      if (window.sessionStorage.getItem("portfolio-intro-seen") === "1") {
        return;
      }
      window.sessionStorage.setItem("portfolio-intro-seen", "1");
    } catch {
      return;
    }

    let cancelled = false;
    let returnTimer: number | undefined;

    const cancelIntro = () => {
      cancelled = true;
      if (returnTimer) window.clearTimeout(returnTimer);
      window.removeEventListener("wheel", cancelIntro);
      window.removeEventListener("touchstart", cancelIntro);
      window.removeEventListener("keydown", cancelIntro);
    };

    window.addEventListener("wheel", cancelIntro, { passive: true, once: true });
    window.addEventListener("touchstart", cancelIntro, {
      passive: true,
      once: true,
    });
    window.addEventListener("keydown", cancelIntro, { once: true });

    const startTimer = window.setTimeout(() => {
      if (cancelled || window.scrollY > 10) return;
      window.scrollTo({ top: 72, behavior: "smooth" });
      returnTimer = window.setTimeout(() => {
        if (!cancelled) {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        cancelIntro();
      }, 850);
    }, 650);

    return () => {
      window.clearTimeout(startTimer);
      cancelIntro();
    };
  }, [shouldReduceMotion]);

  // Global mouse wheel + keyboard navigation (disabled only while File Structure sidebar is open)
  useEffect(() => {
    if (isWheelLocked) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        stepOptionWheel(-1);
      } else if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        stepOptionWheel(1);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4) return;
      e.preventDefault();

      const now = performance.now();
      if (now - wheelThrottleRef.current < 165) return;
      wheelThrottleRef.current = now;

      stepOptionWheel(e.deltaY > 0 ? 1 : -1);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("wheel", handleWheel);
    };
  }, [isWheelLocked, stepOptionWheel]);

  const branchedItems: BranchedMenuItem[] = useMemo(
    () => [
      {
        label: "Games",
        children: gamesList.map((g) => ({
          value: g.id,
          label: g.title,
          icon: <Gamepad2 className="h-3.5 w-3.5" />,
        })),
      },
      {
        label: "Projects",
        children: projectsList.map((p) => ({
          value: p.id,
          label: p.title,
          icon: <FolderGit2 className="h-3.5 w-3.5" />,
        })),
      },
    ],
    [gamesList, projectsList]
  );

  const allProjects = useMemo(
    () => [...gamesList, ...projectsList],
    [gamesList, projectsList]
  );

  const selectedProject = useMemo(
    () => allProjects.find((p) => p.id === selectedProjectId) ?? gamesList[0],
    [allProjects, gamesList, selectedProjectId]
  );

  const openFileStructureSidebar = useCallback(async () => {
    setFileSidebarOpen(true);
    setSidebarTreeLoading(true);
    setSidebarTreeError(false);

    if (!selectedProject.repoSlug) {
      setSidebarTreeNodes(selectedProject.fileTree);
      setSidebarTreeLoading(false);
      return;
    }

    const branch =
      (selectedProject as ModernProjectEntry & { defaultBranch?: string })
        .defaultBranch ?? "main";
    const result = await fetchRepositoryFileTree(
      selectedProject.repoSlug,
      branch,
      selectedProject.fileTree
    );
    setSidebarTreeNodes(result.nodes);
    setSidebarTreeError(
      result.fromCacheOrFallback && result.nodes.length === 0
    );
    setSidebarTreeLoading(false);
  }, [selectedProject]);

  const getSocialIcon = (id: string) => {
    switch (id) {
      case "github":
        return <GitHubIcon className="h-4 w-4" />;
      case "linkedin":
        return <LinkedInIcon className="h-4 w-4" />;
      case "leetcode":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
          </svg>
        );
      default:
        return <Gamepad2 className="h-4 w-4" />;
    }
  };

  const sectionVariants = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        initial: { opacity: 0, y: 12, filter: "blur(4px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        exit: { opacity: 0, y: -10, filter: "blur(4px)" },
      };

  const transitionProps = shouldReduceMotion
    ? { duration: 0.1 }
    : { duration: 0.44, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div className="relative min-h-screen w-full bg-black text-white selection:bg-white selection:text-black">
      <ParticlesBackground />
      <TriangleCursor />

      {/* Vertically Centered on Desktop; Clean Top-Mounted Horizontal Wheel on Mobile */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-start px-6 py-6 sm:px-10 lg:items-center lg:px-12 lg:py-10">
        <div className="flex w-full flex-col lg:flex-row lg:items-center lg:gap-14">
          {/* LEFT COLUMN: Circular Option Wheel + Vertical Sling Button (Pronounced arc, 3 options visible) */}
          <aside className="relative hidden w-[350px] shrink-0 items-center gap-3 lg:-ml-4 lg:flex">
            <div className="relative z-20 flex shrink-0 flex-col items-center justify-center">
              <SlingButton
                axis="vertical"
                size={40}
                maxPull={84}
                armAt={30}
                ariaLabel="Sling vertically to cycle Option Wheel"
                onSend={(dir) => stepOptionWheel(dir)}
              />
            </div>

            <div className="h-[540px] flex-1">
              <OptionWheel
                items={WHEEL_RING_ITEMS}
                selected={wheelRingIndex}
                onChange={(ringIdx) => {
                  setWheelRingIndex(ringIdx);
                  setActiveIndex(ringIdx % WHEEL_OPTIONS.length);
                }}
                textColor="#4a4a4a"
                activeColor="#ffffff"
                fontSize={2.0}
                spacing={1.45}
                curve={1.55}
                tilt={10}
                blur={1.8}
                fade={0.18}
                minOpacity={0.16}
                inset={56}
                loop={true}
                enableLocalWheel={false}
              />
            </div>
          </aside>

          {/* Mobile/Tablet Horizontal Circular Wheel (Center at top notch, upside-down arc below) */}
          <div className="mb-6 w-full border-b border-white/10 pb-2 lg:hidden">
            <div className="h-[112px] w-full overflow-hidden">
              <OptionWheel
                items={WHEEL_RING_ITEMS}
                selected={wheelRingIndex}
                onChange={(ringIdx) => {
                  setWheelRingIndex(ringIdx);
                  setActiveIndex(ringIdx % WHEEL_OPTIONS.length);
                }}
                orientation="horizontal"
                textColor="#525252"
                activeColor="#ffffff"
                fontSize={1.25}
                spacing={1.25}
                curve={1.85}
                tilt={15}
                blur={1.5}
                fade={0.28}
                minOpacity={0.2}
                smoothing={280}
                loop={true}
                draggable={true}
                enableLocalWheel={false}
              />
            </div>
          </div>

          {/* RIGHT / MAIN DYNAMIC CONTENT AREA */}
          <main className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              {activeSection === "About" && (
                <motion.section
                  key="modern-about"
                  variants={sectionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={transitionProps}
                  className="max-w-3xl space-y-8"
                >
                  <div className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                    01 / About
                  </div>

                  <div>
                    <h1 className="sr-only">Hello there...</h1>
                    <div className="h-[72px] w-full sm:h-[92px]">
                      <TechTextCanvas
                        text="Hello there..."
                        align="left"
                        fontWeight={600}
                        fontSize={heroFontSize}
                        color="#ffffff"
                        accentColor="#a3a3a3"
                        intro="assemble"
                        guides={false}
                        labels={false}
                        speed={0.85}
                      />
                    </div>
                    <p className="mt-4 text-lg leading-relaxed text-neutral-200 sm:text-xl">
                      Computer Science student and indie game developer working
                      primarily with Unity and C#.
                    </p>
                  </div>

                  <p className="text-base leading-relaxed text-neutral-400 sm:text-lg">
                    I build games centered on tactile movement, tight player
                    feedback, and systemic mechanics—exploring gameplay
                    programming, multiplayer systems, procedural generation, and
                    2D/3D game development across game jams and personal
                    prototypes.
                  </p>

                  <div className="grid grid-cols-1 gap-8 border-t border-white/10 pt-7 sm:grid-cols-2">
                    <div className="space-y-2.5">
                      <div className="font-mono text-xs uppercase tracking-wider text-neutral-500">
                        Education &amp; Community
                      </div>
                      <ul className="space-y-2 text-sm text-neutral-300">
                        <li className="transition-colors hover:text-white">
                          SRM University-AP
                        </li>
                        <li className="transition-colors hover:text-white">
                          GDAI Student Ambassador Program
                        </li>
                        <li className="transition-colors hover:text-white">
                          SRM AP Game Development Club
                        </li>
                      </ul>
                    </div>

                    <div className="space-y-2.5">
                      <div className="font-mono text-xs uppercase tracking-wider text-neutral-500">
                        Recognition
                      </div>
                      <ul className="space-y-2 text-sm text-neutral-300">
                        <li className="transition-colors hover:text-white">
                          1st Place, Just a Hackathon — Time Traveler
                        </li>
                        <li className="transition-colors hover:text-white">
                          Best Art Direction, Geek-N-Jam — Nightmare
                        </li>
                      </ul>
                    </div>
                  </div>
                </motion.section>
              )}

              {activeSection === "Stack" && (
                <motion.section
                  key="modern-stack"
                  variants={sectionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={transitionProps}
                  className="max-w-3xl space-y-7"
                >
                  <div className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                    02 / Stack
                  </div>

                  <h2 className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    Technical Skills
                  </h2>

                  <div className="space-y-7 border-t border-white/10 pt-7">
                    {STACK_GROUPS.map((group) => (
                      <div key={group.label}>
                        <h3 className="mb-3.5 font-mono text-xs uppercase tracking-wider text-neutral-500">
                          {group.label}
                        </h3>
                        <div className="flex flex-wrap gap-2.5">
                          {group.items.map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md border border-white/12 px-3.5 py-2 text-sm text-neutral-200 transition-colors hover:border-white/35 hover:text-white sm:text-base"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.section>
              )}

              {activeSection === "Projects" && (
                <motion.section
                  key="modern-projects-workspace"
                  variants={sectionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={transitionProps}
                  className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12"
                >
                  {/* Branched Directory Menu */}
                  <div
                    className={`lg:col-span-4 lg:border-r lg:border-white/10 lg:pr-6 ${
                      mobileShowDetail ? "hidden lg:block" : "block"
                    }`}
                  >
                    <div className="mb-4 font-mono text-xs uppercase tracking-widest text-neutral-500">
                      03 / Directory
                    </div>

                    {reposLoading ? (
                      <div className="space-y-3 py-2">
                        <Skeleton className="h-4 w-20" />
                        <div className="space-y-2.5 pl-4">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-36" />
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-4 w-32" />
                        </div>
                        <Skeleton className="mt-3 h-4 w-24" />
                        <div className="space-y-2.5 pl-4">
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-4 w-32" />
                        </div>
                      </div>
                    ) : (
                      <BranchedMenu
                        items={branchedItems}
                        defaultOpen={[0, 1]}
                        activeValue={selectedProjectId}
                        onSelect={(val) => {
                          setSelectedProjectId(val);
                          setMobileShowDetail(true);
                          setFileSidebarOpen(false);
                        }}
                        color="#ffffff"
                        accentColor="#ffffff"
                        lineColor="#2a2a2a"
                        width={250}
                        rowHeight={38}
                        fontSize={14}
                      />
                    )}
                  </div>

                  {/* Project Detail View */}
                  <div
                    className={`lg:col-span-8 ${
                      mobileShowDetail ? "block" : "hidden lg:block"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="mb-5 inline-flex items-center gap-2 font-mono text-xs text-neutral-400 hover:text-white cursor-pointer lg:hidden"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back to Directory</span>
                    </button>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedProject.id}
                        initial={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: 8 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, y: -8 }
                        }
                        transition={transitionProps}
                        className="max-w-xl space-y-6"
                      >
                        <div className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                          {selectedProject.branch}
                        </div>

                        <TechText
                          text={selectedProject.title}
                          className="font-[family-name:var(--font-heading)] text-3xl sm:text-4xl"
                        />

                        <p className="text-base leading-relaxed text-neutral-300 sm:text-lg">
                          {selectedProject.descriptionParts.map((part, idx) =>
                            part.highlight ? (
                              <Highlighter
                                key={idx}
                                delay={0.12 + idx * 0.06}
                                action="highlight"
                              >
                                {part.text}
                              </Highlighter>
                            ) : (
                              <React.Fragment key={idx}>
                                {part.text}
                              </React.Fragment>
                            )
                          )}
                        </p>

                        {selectedProject.technologies &&
                          selectedProject.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {selectedProject.technologies.map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded-md border border-white/12 px-3 py-1 font-mono text-xs text-neutral-300"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}

                        {/* Action Buttons: GitHub, itch.io, and File Structure trigger */}
                        <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                          {selectedProject.githubUrl && (
                            <a
                              href={selectedProject.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-neutral-200"
                            >
                              <GitHubIcon className="h-4 w-4" />
                              <span>GitHub</span>
                              <ArrowUpRight className="h-4 w-4" />
                            </a>
                          )}

                          {selectedProject.itchUrl && (
                            <a
                              href={selectedProject.itchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/50"
                            >
                              <Gamepad2 className="h-4 w-4" />
                              <span>itch.io</span>
                              <ArrowUpRight className="h-4 w-4" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={openFileStructureSidebar}
                            className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:border-white/60 hover:bg-white/[0.06] cursor-pointer"
                          >
                            <FolderTree className="h-4 w-4" />
                            <span>File Structure</span>
                          </button>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.section>
              )}

              {activeSection === "Contributions" && (
                <motion.section
                  key="modern-contributions"
                  variants={sectionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={transitionProps}
                >
                  <ContributionsSection />
                </motion.section>
              )}

              {activeSection === "Contact" && (
                <motion.section
                  key="modern-contact"
                  variants={sectionVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={transitionProps}
                  className="max-w-2xl space-y-7"
                >
                  <div className="font-mono text-xs uppercase tracking-widest text-neutral-500">
                    05 / Contact
                  </div>

                  <h2 className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    Connect
                  </h2>

                  <p className="text-base leading-relaxed text-neutral-400 sm:text-lg">
                    Find my repositories, playable builds, and profile links
                    below.
                  </p>

                  <div className="divide-y divide-white/10 border-y border-white/10">
                    {SOCIAL_LINKS.map((link, idx) => (
                      <motion.a
                        key={link.id}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1 }
                            : { opacity: 0, x: -12 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        whileHover={
                          shouldReduceMotion ? undefined : { x: 6 }
                        }
                        transition={{
                          duration: 0.42,
                          delay: shouldReduceMotion ? 0 : idx * 0.09,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="group flex items-center justify-between py-5 transition-colors hover:text-white"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-neutral-400 transition-transform duration-200 group-hover:scale-110 group-hover:text-white">
                            {getSocialIcon(link.id)}
                          </span>
                          <div>
                            <div className="text-base font-medium text-white">
                              {link.label}
                            </div>
                            <div className="font-mono text-xs text-neutral-500 transition-colors group-hover:text-neutral-400">
                              {link.handle}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-neutral-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                      </motion.a>
                    ))}
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Staggered File Structure Sidebar Drawer */}
      <FileStructureSidebar
        open={fileSidebarOpen}
        onClose={() => setFileSidebarOpen(false)}
        title={selectedProject.title}
        githubUrl={selectedProject.githubUrl}
        nodes={sidebarTreeNodes}
        loading={sidebarTreeLoading}
        error={sidebarTreeError}
      />
    </div>
  );
}
