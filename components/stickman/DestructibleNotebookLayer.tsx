"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

interface PhysicsFragment {
  ownerEl: HTMLElement;
  origX: number;
  origY: number;
  width: number;
  height: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  targetAngle: number;
  angVel: number;
  settleY: number;
  displaced: boolean;
  restoring: boolean;
  node: HTMLElement | null;
  kind: "char" | "card" | "cell";
  char?: string;
  font?: string;
  color?: string;
  bgColor?: string;
}

export interface DestructibleNotebookHandle {
  slashAt: (x: number, y: number, radius: number, dirX: number) => boolean;
  restoreAll: (onComplete?: () => void) => void;
  clearTargetsCache: () => void;
}

interface DestructibleNotebookLayerProps {
  active: boolean;
  onDestroyedChange?: (hasDestroyed: boolean) => void;
}

export const DestructibleNotebookLayer = forwardRef<
  DestructibleNotebookHandle,
  DestructibleNotebookLayerProps
>(function DestructibleNotebookLayer({ active, onDestroyedChange }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fragmentsRef = useRef<PhysicsFragment[]>([]);
  const capturedOwnersRef = useRef<Set<HTMLElement>>(new Set());
  const hiddenElsRef = useRef<Set<HTMLElement>>(new Set());
  const restoringCallbackRef = useRef<(() => void) | null>(null);
  const restoringRef = useRef(false);
  const rafRef = useRef<number>(0);
  const lastSlashCheckRef = useRef<number>(0);
  const onDestroyedRef = useRef(onDestroyedChange);
  onDestroyedRef.current = onDestroyedChange;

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
      const list = fragmentsRef.current;
      let anyActive = false;
      let anyRestoring = false;

      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        const el = b.node;
        if (!el) continue;

        if (b.restoring) {
          anyActive = true;
          const blend = 1 - Math.exp(-10 * dt);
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
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
        } else if (b.displaced) {
          if (b.kind === "card") {
            const blend = 1 - Math.exp(-12 * dt);
            const diff = b.targetAngle - b.angle;
            if (Math.abs(diff) > 0.3) {
              anyActive = true;
              b.angle += diff * blend;
              el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
            }
          } else {
            if (b.vy !== 0 || b.vx !== 0 || b.y < b.settleY) {
              anyActive = true;
              b.vy += 760 * dt;
              b.x += b.vx * dt;
              b.y += b.vy * dt;
              b.angle += b.angVel * dt;

              if (b.y > b.settleY) {
                b.y = b.settleY;
                b.vy = -Math.abs(b.vy) * 0.26;
                b.vx *= 0.68;
                b.angVel *= 0.5;
                if (Math.abs(b.vy) < 26) {
                  b.vy = 0;
                  b.vx = 0;
                  b.angVel = 0;
                }
              }
              b.x = Math.max(8, Math.min(window.innerWidth - 28, b.x));
              el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
            }
          }
        }
      }

      if (restoringRef.current && !anyRestoring) {
        restoringRef.current = false;
        hiddenElsRef.current.forEach((el) => {
          el.style.opacity = "";
        });
        hiddenElsRef.current.clear();
        if (containerRef.current) containerRef.current.innerHTML = "";
        fragmentsRef.current = [];
        capturedOwnersRef.current.clear();
        onDestroyedRef.current?.(false);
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

  // Lazy spatial capture: only measures elements near (x, y) that haven't been captured yet!
  // Zero layout thrash on far-away elements, and guarantees async LeetCode cells get captured.
  const captureNearPoint = (x: number, y: number, radius: number) => {
    if (!containerRef.current) return;
    const list = fragmentsRef.current;
    const captured = capturedOwnersRef.current;
    const maxBottom = window.innerHeight - 36;

    const textEls = document.querySelectorAll<HTMLElement>(
      '[data-destructible="true"]'
    );
    textEls.forEach((el) => {
      if (captured.has(el)) return;
      const rect = el.getBoundingClientRect();
      if (
        rect.width === 0 ||
        x < rect.left - radius - 20 ||
        x > rect.right + radius + 20 ||
        y < rect.top - radius - 20 ||
        y > rect.bottom + radius + 20
      ) {
        return;
      }

      captured.add(el);
      const style = window.getComputedStyle(el);
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const color = style.color;

      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node.textContent ?? "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch.trim() === "") continue;
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const charRect = range.getBoundingClientRect();
          if (charRect.width === 0 || charRect.height === 0) continue;

          // ~45% of letters settle on a ruled line mid-page; others fall to bottom floor
          const settleOnLine = Math.random() < 0.45;
          const lineOffset = Math.floor(2 + Math.random() * 6) * 32;
          const rawSettle = settleOnLine
            ? Math.round((charRect.top + lineOffset) / 32) * 32 - charRect.height + 2
            : maxBottom;
          const settleY = Math.min(maxBottom, Math.max(charRect.top + 28, rawSettle));

          list.push({
            ownerEl: el,
            origX: charRect.left,
            origY: charRect.top,
            width: charRect.width,
            height: charRect.height,
            x: charRect.left,
            y: charRect.top,
            vx: 0,
            vy: 0,
            angle: 0,
            targetAngle: 0,
            angVel: 0,
            settleY,
            displaced: false,
            restoring: false,
            node: null,
            kind: "char",
            char: ch,
            font,
            color,
          });
        }
      }
    });

    const cellEls = document.querySelectorAll<HTMLElement>(
      '[data-destructible-cell="true"]'
    );
    cellEls.forEach((el) => {
      if (captured.has(el)) return;
      const rect = el.getBoundingClientRect();
      if (
        rect.width === 0 ||
        Math.hypot(rect.left + rect.width * 0.5 - x, rect.top + rect.height * 0.5 - y) >
          radius + 36
      ) {
        return;
      }
      captured.add(el);
      const settleY = Math.min(
        maxBottom,
        Math.max(rect.top + 32, maxBottom - Math.random() * 24)
      );
      list.push({
        ownerEl: el,
        origX: rect.left,
        origY: rect.top,
        width: rect.width,
        height: rect.height,
        x: rect.left,
        y: rect.top,
        vx: 0,
        vy: 0,
        angle: 0,
        targetAngle: 0,
        angVel: 0,
        settleY,
        displaced: false,
        restoring: false,
        node: null,
        kind: "cell",
        bgColor: el.style.backgroundColor || "#4E9A59",
      });
    });

    const cardEls = document.querySelectorAll<HTMLElement>(
      '[data-destructible-card="true"]'
    );
    cardEls.forEach((el) => {
      if (captured.has(el)) return;
      const rect = el.getBoundingClientRect();
      if (
        rect.width === 0 ||
        x < rect.left - radius - 30 ||
        x > rect.right + radius + 30 ||
        y < rect.top - radius - 30 ||
        y > rect.bottom + radius + 30
      ) {
        return;
      }
      captured.add(el);
      list.push({
        ownerEl: el,
        origX: rect.left,
        origY: rect.top,
        width: rect.width,
        height: rect.height,
        x: rect.left,
        y: rect.top,
        vx: 0,
        vy: 0,
        angle: 0,
        targetAngle: 0,
        angVel: 0,
        settleY: rect.top,
        displaced: false,
        restoring: false,
        node: null,
        kind: "card",
      });
    });
  };

  useEffect(() => {
    if (!active) {
      stopLoop();
      hiddenElsRef.current.forEach((el) => {
        el.style.opacity = "";
      });
      hiddenElsRef.current.clear();
      fragmentsRef.current = [];
      capturedOwnersRef.current.clear();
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
    clearTargetsCache() {
      const hasDisplaced = fragmentsRef.current.some((f) => f.displaced);
      if (!hasDisplaced) {
        fragmentsRef.current = [];
        capturedOwnersRef.current.clear();
      }
    },
    slashAt(x: number, y: number, radius: number, dirX: number) {
      if (!active) return false;
      const now = performance.now();
      if (now - lastSlashCheckRef.current < 55) return false;
      lastSlashCheckRef.current = now;

      let displacedCount = 0;
      for (let i = 0; i < fragmentsRef.current.length; i++) {
        if (fragmentsRef.current[i].displaced) displacedCount++;
      }
      if (displacedCount >= 420) return false;

      captureNearPoint(x, y, radius);

      let hitAny = false;
      const newlyBrokenOwners = new Set<HTMLElement>();

      for (const b of fragmentsRef.current) {
        if (b.displaced || b.restoring) continue;
        const cx = b.origX + b.width * 0.5;
        const cy = b.origY + b.height * 0.5;
        if (Math.hypot(cx - x, cy - y) <= radius + (b.kind === "card" ? 30 : 0)) {
          newlyBrokenOwners.add(b.ownerEl);
        }
      }

      if (newlyBrokenOwners.size > 0 && containerRef.current) {
        const docFrag = document.createDocumentFragment();
        const maxPerHit = 3 + Math.floor(Math.random() * 6);
        let hitThisCall = 0;

        for (const b of fragmentsRef.current) {
          if (!newlyBrokenOwners.has(b.ownerEl)) continue;
          if (!hiddenElsRef.current.has(b.ownerEl)) {
            b.ownerEl.style.opacity = "0";
            hiddenElsRef.current.add(b.ownerEl);
          }

          if (!b.node) {
            if (b.kind === "card") {
              const computedDisplay = window.getComputedStyle(b.ownerEl).display;
              const clone = b.ownerEl.cloneNode(true) as HTMLElement;
              clone.style.position = "fixed";
              clone.style.top = "0px";
              clone.style.left = "0px";
              clone.style.display = computedDisplay === "inline" ? "inline-block" : computedDisplay;
              clone.style.boxSizing = "border-box";
              clone.style.width = `${Math.ceil(b.width)}px`;
              clone.style.height = `${Math.ceil(b.height)}px`;
              clone.style.minWidth = "0px";
              clone.style.minHeight = "0px";
              clone.style.maxWidth = `${Math.ceil(b.width)}px`;
              clone.style.maxHeight = `${Math.ceil(b.height)}px`;
              clone.style.overflow = "hidden";
              clone.style.margin = "0px";
              clone.style.opacity = "1";
              clone.style.pointerEvents = "none";
              clone.style.contain = "layout style paint";
              clone.style.backfaceVisibility = "hidden";
              clone.style.willChange = "transform";
              clone.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
              docFrag.appendChild(clone);
              b.node = clone;
            } else if (b.kind === "cell") {
              const tile = document.createElement("div");
              tile.style.position = "fixed";
              tile.style.top = "0px";
              tile.style.left = "0px";
              tile.style.width = `${b.width}px`;
              tile.style.height = `${b.height}px`;
              tile.style.borderRadius = "2px";
              tile.style.backgroundColor = b.bgColor ?? "#4E9A59";
              tile.style.border = "1px solid rgba(37,34,31,0.18)";
              tile.style.contain = "layout style paint";
              tile.style.backfaceVisibility = "hidden";
              tile.style.willChange = "transform";
              tile.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
              docFrag.appendChild(tile);
              b.node = tile;
            } else {
              const span = document.createElement("span");
              span.textContent = b.char ?? "";
              span.style.position = "fixed";
              span.style.top = "0px";
              span.style.left = "0px";
              span.style.font = b.font ?? "";
              span.style.color = b.color ?? "#25221F";
              span.style.lineHeight = "1";
              span.style.contain = "layout style paint";
              span.style.backfaceVisibility = "hidden";
              span.style.willChange = "transform";
              span.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
              docFrag.appendChild(span);
              b.node = span;
            }
          }

          if (b.displaced || b.restoring) continue;
          if (hitThisCall >= maxPerHit) continue;

          const cx = b.origX + b.width * 0.5;
          const cy = b.origY + b.height * 0.5;
          if (Math.hypot(cx - x, cy - y) <= radius + (b.kind === "card" ? 28 : 0)) {
            const chance =
              b.kind === "card" ? 0.55 : b.kind === "cell" ? 0.5 : 0.45;
            if (Math.random() < chance || hitThisCall === 0) {
              b.displaced = true;
              if (b.kind === "card") {
                const sign = Math.random() < 0.5 ? -1 : 1;
                b.targetAngle = sign * (12 + Math.random() * 34);
              } else {
                b.vx =
                  dirX * (85 + Math.random() * 125) + (Math.random() - 0.5) * 70;
                b.vy = -(65 + Math.random() * 85);
                b.angVel = (Math.random() - 0.5) * 320;
              }
              hitAny = true;
              hitThisCall++;
            }
          }
        }
        containerRef.current.appendChild(docFrag);
      }

      if (hitAny) {
        onDestroyedRef.current?.(true);
        ensureLoopRunning();
      }
      return hitAny;
    },
    restoreAll(onComplete?: () => void) {
      const anyBroken = fragmentsRef.current.some((b) => b.displaced || b.node);
      if (!anyBroken) {
        hiddenElsRef.current.forEach((el) => {
          el.style.opacity = "";
        });
        hiddenElsRef.current.clear();
        capturedOwnersRef.current.clear();
        onDestroyedRef.current?.(false);
        onComplete?.();
        return;
      }

      restoringRef.current = true;
      restoringCallbackRef.current = onComplete ?? null;
      for (const b of fragmentsRef.current) {
        if (b.displaced || b.node) {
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
