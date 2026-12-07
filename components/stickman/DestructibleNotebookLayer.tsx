"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

interface LetterBody {
  char: string;
  origX: number;
  origY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angVel: number;
  font: string;
  color: string;
  displaced: boolean;
  restoring: boolean;
}

export interface DestructibleNotebookHandle {
  slashAt: (x: number, y: number, radius: number, dirX: number) => boolean;
  restoreAll: (onComplete?: () => void) => void;
}

interface DestructibleNotebookLayerProps {
  active: boolean;
}

export const DestructibleNotebookLayer = forwardRef<
  DestructibleNotebookHandle,
  DestructibleNotebookLayerProps
>(function DestructibleNotebookLayer({ active }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bodiesRef = useRef<LetterBody[]>([]);
  const spansRef = useRef<HTMLSpanElement[]>([]);
  const hiddenElsRef = useRef<HTMLElement[]>([]);
  const restoringCallbackRef = useRef<(() => void) | null>(null);
  const restoringRef = useRef(false);

  // Capture visible [data-destructible="true"] letters when combat activates
  useEffect(() => {
    if (!active) {
      hiddenElsRef.current.forEach((el) => {
        el.style.opacity = "";
      });
      hiddenElsRef.current = [];
      bodiesRef.current = [];
      spansRef.current = [];
      restoringRef.current = false;
      if (containerRef.current) containerRef.current.innerHTML = "";
      return;
    }

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-destructible="true"]')
    );
    const bodies: LetterBody[] = [];
    const hiddenEls: HTMLElement[] = [];

    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
      if (bodies.length >= 90) break;

      const style = window.getComputedStyle(el);
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const color = style.color;

      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent ?? "";
        for (let i = 0; i < text.length; i++) {
          if (bodies.length >= 90) break;
          const ch = text[i];
          if (ch.trim() === "") continue;
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const charRect = range.getBoundingClientRect();
          if (charRect.width === 0 || charRect.height === 0) continue;

          bodies.push({
            char: ch,
            origX: charRect.left,
            origY: charRect.top,
            x: charRect.left,
            y: charRect.top,
            vx: 0,
            vy: 0,
            angle: 0,
            angVel: 0,
            font,
            color,
            displaced: false,
            restoring: false,
          });
        }
      }

      el.style.opacity = "0";
      hiddenEls.push(el);
    }

    bodiesRef.current = bodies;
    hiddenElsRef.current = hiddenEls;

    // Build lightweight span nodes once (zero React re-renders per frame)
    if (containerRef.current) {
      containerRef.current.innerHTML = "";
      const spans: HTMLSpanElement[] = [];
      for (const b of bodies) {
        const span = document.createElement("span");
        span.textContent = b.char;
        span.style.position = "fixed";
        span.style.top = "0px";
        span.style.left = "0px";
        span.style.font = b.font;
        span.style.color = b.color;
        span.style.lineHeight = "1";
        span.style.willChange = "transform";
        span.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
        containerRef.current.appendChild(span);
        spans.push(span);
      }
      spansRef.current = spans;
    }

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const list = bodiesRef.current;
      const spans = spansRef.current;
      const scrollY = window.scrollY;
      let anyStillRestoring = false;

      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        const span = spans[i];
        if (!span) continue;

        if (b.restoring) {
          const blend = 1 - Math.exp(-8.5 * dt);
          b.x += (b.origX - b.x) * blend;
          b.y += (b.origY - b.y) * blend;
          b.angle += (0 - b.angle) * blend;
          if (
            Math.abs(b.origX - b.x) < 0.8 &&
            Math.abs(b.origY - b.y) < 0.8 &&
            Math.abs(b.angle) < 0.8
          ) {
            b.x = b.origX;
            b.y = b.origY;
            b.angle = 0;
            b.displaced = false;
            b.restoring = false;
          } else {
            anyStillRestoring = true;
          }
          span.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
        } else if (b.displaced) {
          b.vy += 880 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.angle += b.angVel * dt;

          // Bounce off ruled lines / floor
          const docBottom = b.y + 22 + scrollY;
          const lineRemainder = docBottom % 32;
          if (b.vy > 120 && lineRemainder < 4 && b.y > b.origY + 28) {
            b.vy = -b.vy * 0.38;
            b.vx *= 0.72;
            b.angVel *= 0.6;
          }
          const maxBottom = window.innerHeight - 28;
          if (b.y > maxBottom) {
            b.y = maxBottom;
            b.vy = -Math.abs(b.vy) * 0.35;
            b.vx *= 0.75;
            b.angVel *= 0.55;
            if (Math.abs(b.vy) < 35) {
              b.vy = 0;
              b.vx *= 0.85;
              b.angVel = 0;
            }
          }
          b.x = Math.max(4, Math.min(window.innerWidth - 24, b.x));
          span.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
        }
      }

      if (restoringRef.current && !anyStillRestoring) {
        restoringRef.current = false;
        const cb = restoringCallbackRef.current;
        restoringCallbackRef.current = null;
        cb?.();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      hiddenEls.forEach((el) => {
        el.style.opacity = "";
      });
    };
  }, [active]);

  useImperativeHandle(ref, () => ({
    slashAt(x: number, y: number, radius: number, dirX: number) {
      let hitAny = false;
      for (const b of bodiesRef.current) {
        if (b.displaced || b.restoring) continue;
        const dist = Math.hypot(b.x + 8 - x, b.y + 12 - y);
        if (dist <= radius) {
          b.displaced = true;
          b.vx = dirX * (130 + Math.random() * 190) + (Math.random() - 0.5) * 90;
          b.vy = -(160 + Math.random() * 220);
          b.angVel = (Math.random() - 0.5) * 420;
          hitAny = true;
        }
      }
      return hitAny;
    },
    restoreAll(onComplete?: () => void) {
      restoringRef.current = true;
      restoringCallbackRef.current = onComplete ?? null;
      for (const b of bodiesRef.current) {
        if (b.displaced) {
          b.restoring = true;
          b.vx = 0;
          b.vy = 0;
          b.angVel = 0;
        }
      }
    },
  }));

  if (!active) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
    />
  );
});
