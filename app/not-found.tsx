"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Gamepad2, Home, RotateCcw, Sparkles } from "lucide-react";

export default function NotFound() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-6 bg-black text-white overflow-hidden">
      {/* Background atmosphere */}
      <div className="mesh-gradient" aria-hidden="true" />
      <div className="noise-overlay" aria-hidden="true" />

      <div className="relative z-10 max-w-md w-full text-center">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          {/* Error code with game aesthetic */}
          <div className="relative">
            <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-500">
              Error 404
            </span>
            <motion.div
              initial={shouldReduceMotion ? { scale: 1 } : { scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2 flex items-center justify-center gap-2"
            >
              <span className="text-7xl sm:text-9xl font-bold font-mono text-white/90">
                404
              </span>
              <motion.div
                animate={{
                  rotate: [0, 10, -10, 10, 0],
                }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="text-4xl"
              >
                <Gamepad2 className="text-[var(--accent-rust)]" />
              </motion.div>
            </motion.div>
          </div>

          {/* Message */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-3"
          >
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Level Not Found
            </h1>
            <p className="text-neutral-400 leading-relaxed">
              Looks like you've wandered into unloaded chunks. The level you're
              looking for doesn't exist or has been moved to a different save
              file.
            </p>
          </motion.div>

          {/* Hint */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-lg border border-white/10 bg-black/50 p-4 text-sm text-neutral-500"
          >
            <div className="font-mono text-xs uppercase tracking-wider text-neutral-400 mb-2">
              Debug Info
            </div>
            <div className="space-y-1 text-left font-mono text-[11px]">
              <div>→ Check the URL for typos</div>
              <div>→ Use the navigation wheel to explore</div>
              <div>→ Return to the main menu</div>
            </div>
          </motion.div>

          {/* Action buttons */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-medium text-black transition-all duration-200 hover:bg-neutral-200 hover:shadow-[0_0_24px_rgba(255,255,255,0.3)] w-full sm:w-auto"
            >
              <Home className="h-4 w-4" />
              <span>Return to Main Menu</span>
            </Link>
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 bg-black/50 px-5 py-3 text-sm font-medium text-white transition-all duration-200 hover:border-white/50 hover:bg-white/[0.06] w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Go Back</span>
            </button>
          </motion.div>

          {/* Easter egg */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="pt-6 flex items-center justify-center gap-2 text-neutral-600"
          >
            <Sparkles className="h-4 w-4" />
            <span className="font-mono text-xs">Maybe there's a secret level? Press ↑↑↓↓←→←→BA</span>
            <Sparkles className="h-4 w-4" />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}