"use client";

import React, { useEffect, useRef } from "react";

export function TriangleCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const trailRefs = useRef<(HTMLDivElement | null)[]>([]);
  const posRef = useRef({ x: -100, y: -100, tx: -100, ty: -100 });
  const trailPosRef = useRef<Array<{ x: number; y: number }>>([]);
  const hoverRef = useRef(false);
  const visibleRef = useRef(false);
  const clickRef = useRef(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer) {
      return;
    }

    document.documentElement.setAttribute("data-modern-cursor", "true");

    // Initialize trail positions
    for (let i = 0; i < 5; i++) {
      trailPosRef.current.push({ x: -100, y: -100 });
    }

    let rafId = 0;

    const render = () => {
      const el = cursorRef.current;
      const ring = ringRef.current;
      if (el) {
        if (reducedMotion) {
          posRef.current.x = posRef.current.tx;
          posRef.current.y = posRef.current.ty;
        } else {
          posRef.current.x += (posRef.current.tx - posRef.current.x) * 0.35;
          posRef.current.y += (posRef.current.ty - posRef.current.y) * 0.35;
        }

        const scale = hoverRef.current ? 1.25 : clickRef.current ? 0.85 : 1;
        el.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) scale(${scale}) rotate(${hoverRef.current ? 0 : 0}deg)`;
        el.style.opacity = visibleRef.current ? "1" : "0";
      }

      // Update trail
      trailPosRef.current.unshift({ x: posRef.current.tx, y: posRef.current.ty });
      if (trailPosRef.current.length > 5) trailPosRef.current.pop();

      trailRefs.current.forEach((trailEl, idx) => {
        if (trailEl && trailPosRef.current[idx]) {
          const pos = trailPosRef.current[idx];
          const trailScale = 1 - (idx + 1) * 0.15;
          const trailOpacity = visibleRef.current && hoverRef.current ? (0.4 - idx * 0.08) : 0;
          trailEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${trailScale}) translate(-50%, -50%)`;
          trailEl.style.opacity = String(Math.max(0, trailOpacity));
        }
      });

      if (ring) {
        ring.style.opacity = hoverRef.current ? "0.8" : "0";
        ring.style.transform = hoverRef.current ? "scale(1)" : "scale(0.5)";
      }

      rafId = requestAnimationFrame(render);
    };

    const isInteractive = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'a, button, [role="button"], [role="option"], input, select, textarea, [data-cursor-hover]'
        )
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      posRef.current.tx = e.clientX;
      posRef.current.ty = e.clientY;
      if (!visibleRef.current) {
        posRef.current.x = e.clientX;
        posRef.current.y = e.clientY;
        // Initialize trail at current position
        for (let i = 0; i < trailPosRef.current.length; i++) {
          trailPosRef.current[i] = { x: e.clientX, y: e.clientY };
        }
        visibleRef.current = true;
      }
      hoverRef.current = isInteractive(e.target);
    };

    const onPointerDown = () => {
      clickRef.current = true;
    };

    const onPointerUp = () => {
      clickRef.current = false;
    };

    const onPointerLeave = () => {
      visibleRef.current = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.documentElement.removeAttribute("data-modern-cursor");
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden opacity-0 transition-opacity duration-150 md:block"
      style={{
        transformOrigin: "11px 11px",
        willChange: "transform, opacity",
      }}
    >
      {/* Trail elements */}
      {Array.from({ length: 5 }, (_, i) => (
        <div
          key={i}
          ref={(el) => { trailRefs.current[i] = el; }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-4 w-4 rounded-full bg-[var(--accent-sage)]/30 -translate-x-1/2 -translate-y-1/2"
          style={{ willChange: "transform, opacity" }}
          aria-hidden="true"
        />
      ))}

      {/* Subtle interactive halo ring on hover */}
      <span
        ref={ringRef}
        className="pointer-events-none absolute -left-3 -top-3 h-8 w-8 rounded-full border border-[var(--accent-sage)]/60 opacity-0 transition-all duration-200"
      />

      {/* Polished sharp minimalist white pointer triangle with sage accent */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
        className="drop-shadow-[0_0_12px_rgba(255,255,255,0.5)]"
      >
        <path
          d="M3 2L19.5 9L11.5 11.5L8 19L3 2Z"
          fill="#FFFFFF"
          stroke="#0A0A0A"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {/* Accent inner triangle */}
        <path
          d="M5.5 4.5L14.5 8.5L9.5 10L7.5 14.5L5.5 4.5Z"
          fill="none"
          stroke="#a4b58a"
          strokeWidth="1.2"
          strokeLinejoin="round"
          opacity="0.8"
        />
      </svg>
    </div>
  );
}