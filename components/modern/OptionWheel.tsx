"use client";

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  type CSSProperties,
} from "react";

type Side = "left" | "right";
type Orientation = "vertical" | "horizontal";

export interface OptionWheelProps {
  items?: string[];
  defaultSelected?: number;
  selected?: number;
  onChange?: (index: number, item: string) => void;
  textColor?: string;
  activeColor?: string;
  side?: Side;
  orientation?: Orientation;
  fontSize?: number;
  spacing?: number;
  curve?: number;
  tilt?: number;
  blur?: number;
  fade?: number;
  minOpacity?: number;
  smoothing?: number;
  inset?: number;
  loop?: boolean;
  draggable?: boolean;
  enableLocalWheel?: boolean;
  className?: string;
}

interface WheelConfig {
  count: number;
  items: string[];
  stepPx: number;
  curve: number;
  tilt: number;
  blur: number;
  fade: number;
  minOpacity: number;
  side: Side;
  orientation: Orientation;
  loop: boolean;
  smoothing: number;
  draggable: boolean;
}

const DEFAULT_ITEMS = ["About", "Stack", "Projects", "Contact"];

const OptionWheel = ({
  items = DEFAULT_ITEMS,
  defaultSelected = 0,
  selected,
  onChange,
  textColor = "#525252",
  activeColor = "#ffffff",
  side = "left",
  orientation = "vertical",
  fontSize = 2.45,
  spacing = 1.45,
  curve = 0.85,
  tilt = 6.5,
  blur = 2.2,
  fade = 0.25,
  minOpacity = 0.2,
  smoothing = 280,
  inset = 28,
  loop = true,
  draggable = true,
  enableLocalWheel = false,
  className = "",
}: OptionWheelProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const posRef = useRef(selected ?? defaultSelected);
  const targetRef = useRef(selected ?? defaultSelected);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const cfgRef = useRef<WheelConfig>({} as WheelConfig);
  const onChangeRef = useRef(onChange);
  const selectedRef = useRef(selected ?? defaultSelected);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef<{ pos: number; start: number; id: number } | null>(
    null
  );
  const dragMovedRef = useRef(false);
  const [selectedIndex, setSelectedIndex] = useState(
    selected ?? defaultSelected
  );
  const [isDragging, setIsDragging] = useState(false);

  const remPx =
    typeof window !== "undefined"
      ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      : 16;

  onChangeRef.current = onChange;
  cfgRef.current = {
    count: items.length,
    items,
    stepPx:
      orientation === "horizontal"
        ? Math.max(fontSize * spacing * remPx * 3.1, 122)
        : Math.max(fontSize * spacing * remPx, 1),
    curve,
    tilt,
    blur,
    fade,
    minOpacity,
    side,
    orientation,
    loop,
    smoothing,
    draggable,
  };

  const runFrame = useCallback((now: number) => {
    const dt = Math.min((now - lastRef.current) / 1000, 0.05);
    lastRef.current = now;
    const cfg = cfgRef.current;
    const tau = Math.max(cfg.smoothing, 1) / 1000;
    const k = 1 - Math.exp(-dt / tau);

    const target = targetRef.current;
    const cur = posRef.current;
    let next = cur + (target - cur) * k;
    const settled = Math.abs(target - next) < 0.001;
    if (settled) next = target;
    posRef.current = next;

    const els = itemRefs.current;
    const n = cfg.count;
    const mirror = cfg.side === "right" ? -1 : 1;
    const tiltRad = (cfg.tilt * Math.PI) / 180;
    const R = tiltRad > 0.0005 ? cfg.stepPx / tiltRad : 0;

    for (let i = 0; i < n; i++) {
      const el = els[i];
      if (!el) continue;
      let d = i - next;
      if (cfg.loop && n > 1) {
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }
      const dist = Math.abs(d);

      if (cfg.orientation === "horizontal") {
        let x = d * cfg.stepPx;
        let y = 0;
        let rot = 0;
        if (R > 0) {
          const ang = Math.max(
            -Math.PI / 2,
            Math.min(Math.PI / 2, d * tiltRad)
          );
          x = R * Math.sin(ang);
          y = R * (1 - Math.cos(ang)) * cfg.curve;
          rot = (ang * 180) / Math.PI;
        }
        el.style.transform = `translate(calc(${x.toFixed(2)}px - 50%), calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`;
      } else {
        let x = 0;
        let y = d * cfg.stepPx;
        let rot = 0;
        if (R > 0) {
          const ang = Math.max(
            -Math.PI / 2,
            Math.min(Math.PI / 2, d * tiltRad)
          );
          y = R * Math.sin(ang);
          x = -mirror * R * (1 - Math.cos(ang)) * cfg.curve;
          rot = (mirror * ang * 180) / Math.PI;
        }
        el.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`;
      }

      el.style.opacity = String(
        Math.max(cfg.minOpacity, 1 - dist * cfg.fade)
      );
      el.style.filter =
        cfg.blur > 0
          ? `blur(${(dist * cfg.blur).toFixed(2)}px)`
          : "none";
      el.style.setProperty(
        "--ow-p",
        Math.max(0, 1 - Math.min(dist, 1)).toFixed(4)
      );
    }

    rafRef.current = settled ? null : requestAnimationFrame(runFrame);
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
    }
    lastRef.current = performance.now();
    rafRef.current = requestAnimationFrame(runFrame);
  }, [runFrame]);

  const applyTarget = useCallback(
    (value: number, snap: boolean, emitChange = true) => {
      const cfg = cfgRef.current;
      let v = value;
      if (!cfg.loop) {
        v = Math.min(Math.max(v, 0), Math.max(cfg.count - 1, 0));
      }
      if (snap) v = Math.round(v);
      targetRef.current = v;
      const idx = ((Math.round(v) % cfg.count) + cfg.count) % cfg.count;
      if (idx !== selectedRef.current) {
        selectedRef.current = idx;
        setSelectedIndex(idx);
        if (emitChange) {
          onChangeRef.current?.(idx, cfg.items[idx]);
        }
      }
      startLoop();
    },
    [startLoop]
  );

  useEffect(() => {
    if (selected === undefined) return;
    const cfg = cfgRef.current;
    const curNorm =
      ((Math.round(targetRef.current) % cfg.count) + cfg.count) % cfg.count;
    if (selected !== curNorm) {
      let d = selected - curNorm;
      if (cfg.loop && cfg.count > 1) {
        if (d > cfg.count / 2) d -= cfg.count;
        else if (d < -cfg.count / 2) d += cfg.count;
      }
      applyTarget(Math.round(targetRef.current) + d, true, false);
    }
  }, [selected, applyTarget]);

  useEffect(() => {
    if (!enableLocalWheel) return;
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const cfg = cfgRef.current;
      const delta = e.deltaMode === 1 ? e.deltaY * 24 : e.deltaY;
      const step = Math.max(-1, Math.min(1, delta / cfg.stepPx));
      applyTarget(targetRef.current + step, false);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = setTimeout(
        () => applyTarget(targetRef.current, true),
        140
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
    };
  }, [enableLocalWheel, applyTarget]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!cfgRef.current.draggable) return;
      const coord =
        cfgRef.current.orientation === "horizontal" ? e.clientX : e.clientY;
      dragRef.current = {
        pos: coord,
        start: targetRef.current,
        id: e.pointerId,
      };
      dragMovedRef.current = false;
      setIsDragging(true);
    },
    []
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const coord =
        cfgRef.current.orientation === "horizontal" ? e.clientX : e.clientY;
      const delta = coord - drag.pos;
      if (!dragMovedRef.current && Math.abs(delta) > 4) {
        dragMovedRef.current = true;
        rootRef.current?.setPointerCapture(drag.id);
      }
      if (dragMovedRef.current) {
        applyTarget(drag.start - delta / cfgRef.current.stepPx, false);
      }
    },
    [applyTarget]
  );

  const handlePointerEnd = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsDragging(false);
    if (dragMovedRef.current) applyTarget(targetRef.current, true);
  }, [applyTarget]);

  const handleItemClick = useCallback(
    (index: number) => {
      if (dragMovedRef.current) return;
      const cfg = cfgRef.current;
      const cur = targetRef.current;
      let d = index - (((cur % cfg.count) + cfg.count) % cfg.count);
      if (cfg.loop && cfg.count > 1) {
        if (d > cfg.count / 2) d -= cfg.count;
        else if (d < -cfg.count / 2) d += cfg.count;
      }
      applyTarget(cur + d, true);
    },
    [applyTarget]
  );

  useEffect(() => {
    applyTarget(targetRef.current, false, false);
  }, [
    items,
    fontSize,
    spacing,
    curve,
    tilt,
    blur,
    fade,
    minOpacity,
    side,
    orientation,
    loop,
    smoothing,
    applyTarget,
  ]);

  useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    },
    []
  );

  const isHorizontal = orientation === "horizontal";

  return (
    <div
      ref={rootRef}
      role="listbox"
      tabIndex={0}
      aria-label="Section option wheel"
      className={`relative h-full w-full select-none overflow-hidden outline-none [touch-action:none] ${
        isDragging ? "cursor-grabbing" : "cursor-pointer"
      }${className ? ` ${className}` : ""}`}
      style={
        {
          "--ow-text-color": textColor,
          "--ow-active-color": activeColor,
          "--ow-font-size": `${fontSize}rem`,
          "--ow-inset": `${inset}px`,
        } as CSSProperties
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      {items.map((label, index) => (
        <div
          key={`${label}-${index}`}
          ref={(el) => {
            itemRefs.current[index] = el;
          }}
          role="option"
          aria-selected={selectedIndex === index}
          className={`absolute cursor-pointer whitespace-nowrap font-[family-name:var(--font-heading)] leading-none will-change-[transform,opacity,filter] [font-size:var(--ow-font-size)] [color:color-mix(in_srgb,var(--ow-active-color)_calc(var(--ow-p,0)*100%),var(--ow-text-color))] ${
            isHorizontal
              ? "left-1/2 top-[22%] origin-center"
              : side === "right"
                ? "top-1/2 right-[var(--ow-inset)] origin-right"
                : "top-1/2 left-[var(--ow-inset)] origin-left"
          } ${selectedIndex === index ? "font-semibold" : "font-light"}`}
          onClick={() => handleItemClick(index)}
        >
          {label}
        </div>
      ))}
    </div>
  );
};

export default OptionWheel;
