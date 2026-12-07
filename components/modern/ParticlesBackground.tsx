"use client";

import React, { useEffect, useRef } from "react";

interface StarParticle {
  x: number;
  y: number;
  z: number;
  color: string;
  size: number;
  pulsePhase: number;
  pulseSpeed: number;
}

const STAR_COUNT = 300;
const DRIFT_SPEED = 0.06;
const Z_MAX = 800;
const Z_MIN = 10;

const STAR_COLORS = ["#a4b58a", "#d6a66c", "#ffffff", "#f0efe8"];

export function ParticlesBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();
    const pointer = { nx: 0, ny: 0, tnx: 0, tny: 0 };

    const count =
      window.innerWidth < 768 ? Math.floor(STAR_COUNT * 0.5) : STAR_COUNT;

    const stars: StarParticle[] = Array.from({ length: count }, () => ({
      x: (Math.random() - 0.5) * 2000,
      y: (Math.random() - 0.5) * 1400,
      z: Math.random() * (Z_MAX - Z_MIN) + Z_MIN,
      color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
      size: 0.5 + Math.random() * 1.5,
      pulsePhase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.3 + Math.random() * 0.8,
    }));

    const renderFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const focal = Math.max(width, height) * 0.6;

      pointer.nx += (pointer.tnx - pointer.nx) * 0.04;
      pointer.ny += (pointer.tny - pointer.ny) * 0.04;
      const camOffsetX = pointer.nx * 50;
      const camOffsetY = pointer.ny * 40;

      const zStep = DRIFT_SPEED * 80 * dt;

      stars.sort((a, b) => b.z - a.z);

      for (let i = 0; i < stars.length; i++) {
        const p = stars[i];

        if (dt > 0) {
          p.z -= zStep;
          p.pulsePhase += p.pulseSpeed * dt;

          if (p.z <= Z_MIN) {
            p.x = (Math.random() - 0.5) * 2000;
            p.y = (Math.random() - 0.5) * 1400;
            p.z = Z_MAX;
            p.color = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
          }
        }

        const perspective = focal / p.z;
        const sx = cx + (p.x - camOffsetX) * perspective;
        const sy = cy + (p.y - camOffsetY) * perspective;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) {
          continue;
        }

        const depthRatio = 1 - p.z / Z_MAX;
        const pulseScale = 1 + Math.sin(p.pulsePhase) * 0.1;
        const radius = Math.max(0.3, p.size * perspective * 1.5 * pulseScale);
        const alpha = Math.min(0.5, depthRatio * 0.4 + 0.05);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.min(radius, 2), 0, Math.PI * 2);
        ctx.fill();

        if (radius > 1.2) {
          ctx.globalAlpha = alpha * 0.3;
          ctx.beginPath();
          ctx.arc(sx, sy, radius * 2, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) {
        renderFrame(0);
      }
    };

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      renderFrame(dt);
      rafId = requestAnimationFrame(animate);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.tnx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      pointer.tny = (e.clientY / Math.max(height, 1) - 0.5) * 2;
    };

    resize();

    if (reducedMotion) {
      window.addEventListener("resize", resize, { passive: true });
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}