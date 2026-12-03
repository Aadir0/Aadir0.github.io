"use client";

import React, { useEffect, useRef } from "react";

export function TriangleCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const posRef = useRef({ x: -100, y: -100, tx: -100, ty: -100 });
  const hoverRef = useRef(false);
  const visibleRef = useRef(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer) {
      return;
    }

    document.documentElement.setAttribute("data-modern-cursor", "true");

    let rafId = 0;

    const render = () => {
      const el = cursorRef.current;
      const ring = ringRef.current;
      if (el) {
        if (reducedMotion) {
          posRef.current.x = posRef.current.tx;
          posRef.current.y = posRef.current.ty;
        } else {
          posRef.current.x += (posRef.current.tx - posRef.current.x) * 0.44;
          posRef.current.y += (posRef.current.ty - posRef.current.y) * 0.44;
        }

        const scale = hoverRef.current ? 1.2 : 1;
        el.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) scale(${scale})`;
        el.style.opacity = visibleRef.current ? "1" : "0";
      }

      if (ring) {
        ring.style.opacity = hoverRef.current ? "0.9" : "0";
        ring.style.transform = hoverRef.current ? "scale(1)" : "scale(0.65)";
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
        visibleRef.current = true;
      }
      hoverRef.current = isInteractive(e.target);
    };

    const onPointerLeave = () => {
      visibleRef.current = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave
      );
      document.documentElement.removeAttribute("data-modern-cursor");
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden opacity-0 transition-opacity duration-150 md:block"
      style={{
        transformOrigin: "2px 2px",
        willChange: "transform, opacity",
      }}
    >
      {/* Subtle interactive halo ring on hover */}
      <span
        ref={ringRef}
        className="pointer-events-none absolute -left-2 -top-2 h-6 w-6 rounded-full border border-white/55 opacity-0 transition-all duration-150"
      />

      {/* Polished sharp minimalist white pointer triangle */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
        className="drop-shadow-[0_0_8px_rgba(255,255,255,0.45)]"
      >
        <path
          d="M2.5 2L19 9.5L11.2 12L8.4 19.5L2.5 2Z"
          fill="#FFFFFF"
          stroke="#0A0A0A"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
