"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { FileTree } from "@/components/modern/FileTree";
import { Skeleton } from "@/components/modern/Skeleton";
import type { FileTreeNode } from "@/data/modernProjects";

interface FileStructureSidebarProps {
  open: boolean;
  onClose: () => void;
  title: string;
  githubUrl?: string;
  nodes: FileTreeNode[];
  loading: boolean;
  error: boolean;
}

export function FileStructureSidebar({
  open,
  onClose,
  title,
  githubUrl,
  nodes,
  loading,
  error,
}: FileStructureSidebarProps) {
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} file structure`}
        >
          {/* Full-screen backdrop blur behind open sidebar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Staggered White (#FFFFFF) wipe pre-layers inspired by React Bits StaggeredMenu */}
          {!shouldReduceMotion && (
            <>
              <motion.div
                aria-hidden="true"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{
                  duration: 0.55,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="pointer-events-none fixed inset-y-0 right-0 z-10 w-full max-w-md bg-gradient-to-r from-white/95 via-white/90 to-white/85"
              />
              <motion.div
                aria-hidden="true"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{
                  duration: 0.6,
                  delay: 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="pointer-events-none fixed inset-y-0 right-0 z-20 w-full max-w-md bg-gradient-to-r from-[var(--accent-sage)]/15 via-transparent to-[var(--accent-amber)]/10"
              />
            </>
          )}

          {/* Pure Black (#000000) Sidebar Drawer */}
          <motion.aside
            initial={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={
              shouldReduceMotion
                ? { duration: 0.15 }
                : {
                    duration: 0.65,
                    delay: 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }
            }
            className="relative z-30 flex h-full w-full max-w-md flex-col border-l border-white/15 bg-black p-6 text-white shadow-[0_0_80px_-20px_rgba(0,0,0,0.8)] sm:p-8"
          >
            {/* Sidebar Header */}
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/12 pb-4">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-widest text-neutral-500">
                  Repository Tree
                </div>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-white">
                  {title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close file structure sidebar"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 bg-black/50 text-neutral-300 transition-all duration-200 hover:border-white/50 hover:text-white hover:bg-white/[0.05] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Inside Sidebar (background wheel is locked while open) */}
            <div className="flex-1 overflow-y-auto pr-1">
              {loading ? (
                <div className="space-y-3 rounded-lg border border-white/10 bg-black/50 p-4">
                  <Skeleton className="h-4 w-36" />
                  <div className="space-y-2 pl-4">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3.5 w-40" />
                    <Skeleton className="h-3.5 w-28" />
                  </div>
                  <Skeleton className="h-4 w-32" />
                  <div className="space-y-2 pl-4">
                    <Skeleton className="h-3.5 w-36" />
                    <Skeleton className="h-3.5 w-24" />
                  </div>
                </div>
              ) : error && nodes.length === 0 ? (
                <div className="rounded-lg border border-white/10 bg-black/50 p-4 font-mono text-xs text-neutral-400">
                  Unable to load repository tree right now.
                </div>
              ) : (
                <FileTree nodes={nodes} title={`${title} Structure`} />
              )}
            </div>

            {/* Footer Link */}
            {githubUrl && (
              <div className="mt-5 border-t border-white/12 pt-4">
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-white/20 bg-white px-4 py-2.5 text-sm font-medium text-black transition-all duration-200 hover:bg-neutral-200 hover:shadow-[0_0_24px_rgba(255,255,255,0.3)]"
                >
                  <span>Open Repository on GitHub</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}