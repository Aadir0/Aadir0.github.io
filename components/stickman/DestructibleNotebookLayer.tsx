"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

interface LetterBody {
  char: string;
  ownerEl: HTMLElement;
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
  span: HTMLSpanElement | null;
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
  const hiddenElsRef = useRef<Set<HTMLElement>>(new Set());
  const restoringCallbackRef = useRef<(() => void) | null>(null);
  const restoringRef = useRef(false);
  const rafRef = useRef<number>(0);

  const stopLoop = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  };

  const ensureLoopRunning = () => {
    if (rafRef.current) return;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const list = bodiesRef.current;
      const scrollY = window.scrollY;
      let anyActive = false;
      let anyRestoring = false;

      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        const span = b.span;
        if (!span) continue;

        if (b.restoring) {
          anyActive = true;
          const blend = 1 - Math.exp(-9.5 * dt);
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
            anyRestoring = true;
          }
          span.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
        } else if (b.displaced) {
          anyActive = true;
          b.vy += 920 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.angle += b.angVel * dt;

          // Bounce off ruled lines
          const docBottom = b.y + 20 + scrollY;
          const lineRemainder = docBottom % 32;
          if (b.vy > 110 && lineRemainder < 5 && b.y > b.origY + 24) {
            b.vy = -b.vy * 0.4;
            b.vx *= 0.74;
            b.angVel *= 0.65;
          }
          const maxBottom = window.innerHeight - 28;
          if (b.y > maxBottom) {
            b.y = maxBottom;
            b.vy = -Math.abs(b.vy) * 0.36;
            b.vx *= 0.76;
            b.angVel *= 0.6;
            if (Math.abs(b.vy) < 35) {
              b.vy = 0;
              b.vx *= 0.86;
              b.angVel = 0;
            }
          }
          b.x = Math.max(4, Math.min(window.innerWidth - 24, b.x));
          span.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
        }
      }

      if (restoringRef.current && !anyRestoring) {
        restoringRef.current = false;
        hiddenElsRef.current.forEach((el) => {
          el.style.opacity = "";
        });
        hiddenElsRef.current.clear();
        if (containerRef.current) containerRef.current.innerHTML = "";
        bodiesRef.current = [];
        const cb = restoringCallbackRef.current;
        restoringCallbackRef.current = null;
        stopLoop();
        cb?.();
        return;
      }

      if (anyActive) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const captureVisibleTargets = () => {
    if (!containerRef.current) return;
    if (bodiesRef.current.length > 0) return;

    const maxChars = window.innerWidth < 768 ? 42 : 78;
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>('[data-destructible="true"]')
    );
    const bodies: LetterBody[] = [];

    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
      if (bodies.length >= maxChars) break;

      const style = window.getComputedStyle(el);
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const color = style.color;

      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent ?? "";
        for (let i = 0; i < text.length; i++) {
          if (bodies.length >= maxChars) break;
          const ch = text[i];
          if (ch.trim() === "") continue;
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const charRect = range.getBoundingClientRect();
          if (charRect.width === 0 || charRect.height === 0) continue;

          bodies.push({
            char: ch,
            ownerEl: el,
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
            span: null,
          });
        }
      }
    }

    bodiesRef.current = bodies;
  };

  useEffect(() => {
    if (!active) {
      stopLoop();
      hiddenElsRef.current.forEach((el) => {
        el.style.opacity = "";
      });
      hiddenElsRef.current.clear();
      bodiesRef.current = [];
      restoringRef.current = false;
      if (containerRef.current) containerRef.current.innerHTML = "";
    }
    return () => {
      stopLoop();
      hiddenElsRef.current.forEach((el) => {
        el.style.opacity = "";
      });
      hiddenElsRef.current.clear();
    };
  }, [active]);

  useImperativeHandle(ref, () => ({
    slashAt(x: number, y: number, radius: number, dirX: number) {
      if (!active) return false;
      captureVisibleTargets();

      let hitAny = false;
      const newlyBrokenOwners = new Set<HTMLElement>();

      for (const b of bodiesRef.current) {
        if (b.displaced || b.restoring) continue;
        const dist = Math.hypot(b.origX + 8 - x, b.origY + 14 - y);
        if (dist <= radius) {
          newlyBrokenOwners.add(b.ownerEl);
        }
      }

      if (newlyBrokenOwners.size > 0 && containerRef.current) {
        // Materialize all captured letters belonging to the struck heading/word
        for (const b of bodiesRef.current) {
          if (!newlyBrokenOwners.has(b.ownerEl)) continue;
          if (!hiddenElsRef.current.has(b.ownerEl)) {
            b.ownerEl.style.opacity = "0";
            hiddenElsRef.current.add(b.ownerEl);
          }
          if (!b.span) {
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
            b.span = span;
          }

          const dist = Math.hypot(b.origX + 8 - x, b.origY + 14 - y);
          if (dist <= radius * 1.35) {
            b.displaced = true;
            b.vx =
              dirX * (150 + Math.random() * 210) + (Math.random() - 0.5) * 110;
            b.vy = -(170 + Math.random() * 240);
            b.angVel = (Math.random() - 0.5) * 480;
            hitAny = true;
          }
        }
      }

      // Also scatter remaining intact letters of already-broken words if slashed again
      for (const b of bodiesRef.current) {
        if (!b.span || b.displaced || b.restoring) continue;
        const dist = Math.hypot(b.x + 8 - x, b.y + 14 - y);
        if (dist <= radius) {
          b.displaced = true;
          b.vx =
            dirX * (150 + Math.random() * 210) + (Math.random() - 0.5) * 110;
          b.vy = -(170 + Math.random() * 240);
          b.angVel = (Math.random() - 0.5) * 480;
          hitAny = true;
        }
      }

      if (hitAny) {
        ensureLoopRunning();
      }
      return hitAny;
    },
    restoreAll(onComplete?: () => void) {
      const anyBroken = bodiesRef.current.some((b) => b.displaced || b.span);
      if (!anyBroken) {
        hiddenElsRef.current.forEach((el) => {
          el.style.opacity = "";
        });
        hiddenElsRef.current.clear();
        onComplete?.();
        return;
      }

      restoringRef.current = true;
      restoringCallbackRef.current = onComplete ?? null;
      for (const b of bodiesRef.current) {
        if (b.displaced || b.span) {
          b.restoring = true;
          b.vx = 0;
          b.vy = 0;
          b.angVel = 0;
        }
      }
      ensureLoopRunning();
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
