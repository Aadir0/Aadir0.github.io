"use client";

import React, { useEffect, useRef } from "react";

interface WarpParticle {
  x: number;
  y: number;
  z: number;
  color: string;
  sizeFactor: number;
}

// Mirrors React Bits Particles preset="warp":
// particleCount=800, glow=0.6, twinkle=0, particleColors=ffffff,bcd4ff,ffffff,
// particleBaseSize=45, particleSpread=8.5, particleHoverFactor=0.7,
// drift=forward, driftSpeed=0.3
const WARP_COLORS = ["#ffffff", "#bcd4ff", "#ffffff"];
const PARTICLE_COUNT = 800;
const DRIFT_SPEED = 0.16;
const GLOW = 0.6;
const BASE_SIZE = 45;
const SPREAD_SCALE = 8.5 / 10;
const HOVER_FACTOR = 0.7;
const Z_MAX = 1200;
const Z_MIN = 12;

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
      window.innerWidth < 768 ? Math.floor(PARTICLE_COUNT * 0.55) : PARTICLE_COUNT;

    const particles: WarpParticle[] = Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 2400 * SPREAD_SCALE,
      y: (Math.random() - 0.5) * 1600 * SPREAD_SCALE,
      z: Math.random() * (Z_MAX - Z_MIN) + Z_MIN,
      color: WARP_COLORS[i % WARP_COLORS.length],
      sizeFactor: 0.55 + Math.random() * 0.9,
    }));

    const renderFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const focal = Math.max(width, height) * 0.55;

      // Subtle camera parallax toward pointer (particleHoverFactor=0.7)
      pointer.nx += (pointer.tnx - pointer.nx) * 0.05;
      pointer.ny += (pointer.tny - pointer.ny) * 0.05;
      const camOffsetX = pointer.nx * 45 * HOVER_FACTOR;
      const camOffsetY = pointer.ny * 35 * HOVER_FACTOR;

      const zStep = DRIFT_SPEED * 140 * dt;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (dt > 0) {
          p.z -= zStep;
          if (p.z <= Z_MIN) {
            p.x = (Math.random() - 0.5) * 2400 * SPREAD_SCALE;
            p.y = (Math.random() - 0.5) * 1600 * SPREAD_SCALE;
            p.z = Z_MAX;
          }
        }

        const perspective = focal / p.z;
        const sx = cx + (p.x - camOffsetX) * perspective;
        const sy = cy + (p.y - camOffsetY) * perspective;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) {
          continue;
        }

        const depthRatio = 1 - p.z / Z_MAX;
        const radius = Math.max(
          0.35,
          (BASE_SIZE / 45) * perspective * 1.15 * p.sizeFactor
        );
        const alpha = Math.min(0.82, depthRatio * 0.85);

        // Subtle outer glow on closer particles (glow=0.6, twinkle=0)
        if (radius > 1.25) {
          ctx.globalAlpha = alpha * 0.22 * GLOW;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(sx, sy, radius * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.min(radius, 2.6), 0, Math.PI * 2);
        ctx.fill();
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
