"use client";

import React, { useEffect, useRef, useState } from "react";

interface ExperimentalWeatherSkyProps {
  enabled: boolean;
  onToggle: () => void;
}

type DayPhase = "Morning" | "Afternoon" | "Sunset" | "Night";
type WeatherType = "Clear" | "Rain" | "Breeze";

const PHASES: Array<{
  label: DayPhase;
  tint: string;
  badgeColor: string;
}> = [
  { label: "Morning", tint: "rgba(255, 244, 214, 0.14)", badgeColor: "#D97736" },
  { label: "Afternoon", tint: "rgba(255, 255, 255, 0)", badgeColor: "#777168" },
  { label: "Sunset", tint: "rgba(235, 130, 66, 0.16)", badgeColor: "#C85A28" },
  { label: "Night", tint: "rgba(18, 28, 52, 0.24)", badgeColor: "#2866B2" },
];

const WEATHERS: WeatherType[] = ["Clear", "Rain", "Breeze"];

export function ExperimentalWeatherSky({
  enabled,
  onToggle,
}: ExperimentalWeatherSkyProps) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [weatherIdx, setWeatherIdx] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Cycle day/night and weather smoothly when enabled
  useEffect(() => {
    if (!enabled) return;

    const phaseTimer = window.setInterval(() => {
      setPhaseIdx((p) => (p + 1) % PHASES.length);
    }, 12000);

    const weatherTimer = window.setInterval(() => {
      setWeatherIdx((w) => (w + 1) % WEATHERS.length);
    }, 16000);

    return () => {
      window.clearInterval(phaseTimer);
      window.clearInterval(weatherTimer);
    };
  }, [enabled]);

  // GPU-composited lightweight weather particle canvas
  useEffect(() => {
    if (!enabled) return;
    const weather = WEATHERS[weatherIdx];
    const phase = PHASES[phaseIdx].label;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const count = weather === "Rain" ? 48 : weather === "Breeze" ? 22 : 14;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx:
        weather === "Rain"
          ? -38
          : weather === "Breeze"
          ? 45 + Math.random() * 45
          : (Math.random() - 0.5) * 14,
      vy:
        weather === "Rain"
          ? 380 + Math.random() * 140
          : weather === "Breeze"
          ? 18 + Math.random() * 25
          : -10 - Math.random() * 14,
      size: weather === "Rain" ? 10 : 2.5 + Math.random() * 2,
      alpha: 0.25 + Math.random() * 0.45,
    }));

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.y > h + 20) {
          p.y = -15;
          p.x = Math.random() * w;
        } else if (p.y < -20) {
          p.y = h + 15;
          p.x = Math.random() * w;
        }
        if (p.x > w + 20) p.x = -15;
        if (p.x < -20) p.x = w + 15;

        if (weather === "Rain") {
          ctx.strokeStyle =
            phase === "Night"
              ? `rgba(147, 197, 253, ${p.alpha})`
              : `rgba(40, 102, 178, ${p.alpha * 0.65})`;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2.5, p.y + p.size);
          ctx.stroke();
        } else if (weather === "Breeze") {
          ctx.fillStyle = `rgba(217, 119, 54, ${p.alpha * 0.7})`;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.size * 1.4, p.size * 0.7, 0.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (phase === "Night") {
          // Subtle fireflies / stars at night
          ctx.fillStyle = `rgba(250, 204, 21, ${p.alpha * 0.65})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [enabled, weatherIdx, phaseIdx]);

  const currentPhase = PHASES[phaseIdx];
  const currentWeather = WEATHERS[weatherIdx];

  return (
    <>
      {enabled && (
        <>
          {/* Day/Night ambient tint overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-20 transition-colors duration-[2500ms]"
            style={{ backgroundColor: currentPhase.tint }}
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-20"
            style={{ willChange: "transform" }}
          />
        </>
      )}

      {/* Experimental Sky & Weather Toggle */}
      <div
        data-stickman-ignore
        className="fixed right-3.5 bottom-4 z-40 sm:right-5"
      >
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={enabled}
          title="Experimental: Dynamic Weather & Day/Night Cycle"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-hand-body text-xs transition-colors cursor-pointer ${
            enabled
              ? "border-[#2866B2]/50 bg-[#FAF6EE]/95 text-[#25221F]"
              : "border-[#25221F]/30 bg-[#F3EFE6]/90 text-[#777168] hover:border-[#25221F]/60 hover:text-[#25221F]"
          }`}
        >
          <span>{currentPhase.label === "Night" && enabled ? "☾" : "☀"}</span>
          <span>
            {enabled
              ? `${currentPhase.label} · ${currentWeather}`
              : "Sky FX (Exp): OFF"}
          </span>
        </button>
      </div>
    </>
  );
}
