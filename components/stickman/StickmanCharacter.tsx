"use client";

import React, { forwardRef, useImperativeHandle, useRef } from "react";
import type { StickmanJointPose } from "./types";

export interface StickmanRigHandle {
  applyPose: (pose: StickmanJointPose) => void;
  setBadge: (text: string | null) => void;
  setChalkboardText: (text: string | null) => void;
}

export interface StickmanCharacterProps {
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
}

export const StickmanCharacter = forwardRef<
  StickmanRigHandle,
  StickmanCharacterProps
>(function StickmanCharacter({ onPointerDown }, ref) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bodyScaleRef = useRef<SVGGElement>(null);
  const torsoRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const eyesOpenRef = useRef<SVGGElement>(null);
  const eyesBlinkRef = useRef<SVGGElement>(null);

  const lUpperArmRef = useRef<SVGGElement>(null);
  const lLowerArmRef = useRef<SVGGElement>(null);
  const rUpperArmRef = useRef<SVGGElement>(null);
  const rLowerArmRef = useRef<SVGGElement>(null);

  const lUpperLegRef = useRef<SVGGElement>(null);
  const lLowerLegRef = useRef<SVGGElement>(null);
  const rUpperLegRef = useRef<SVGGElement>(null);
  const rLowerLegRef = useRef<SVGGElement>(null);

  const swordRef = useRef<SVGGElement>(null);
  const swingArcRef = useRef<SVGPathElement>(null);
  const chalkboardRef = useRef<SVGGElement>(null);
  const chalkboardTextRef = useRef<SVGTextElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    applyPose(p: StickmanJointPose) {
      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      }
      if (bodyScaleRef.current) {
        bodyScaleRef.current.setAttribute(
          "transform",
          `translate(40, 88) scale(${p.facing * p.scaleX}, ${p.scaleY}) translate(-40, -88)`
        );
      }
      if (torsoRef.current) {
        torsoRef.current.setAttribute(
          "transform",
          `rotate(${p.lean.toFixed(1)} 40 58)`
        );
      }
      if (headRef.current) {
        headRef.current.setAttribute(
          "transform",
          `rotate(${p.headTilt.toFixed(1)} 40 31)`
        );
      }
      if (eyesOpenRef.current && eyesBlinkRef.current) {
        eyesOpenRef.current.style.display = p.blink ? "none" : "block";
        eyesBlinkRef.current.style.display = p.blink ? "block" : "none";
        eyesOpenRef.current.setAttribute(
          "transform",
          `translate(${p.eyeOffsetX.toFixed(1)}, ${p.eyeOffsetY.toFixed(1)})`
        );
      }
      if (lUpperArmRef.current) {
        lUpperArmRef.current.setAttribute(
          "transform",
          `rotate(${p.lUpperArm.toFixed(1)} 40 37)`
        );
      }
      if (lLowerArmRef.current) {
        lLowerArmRef.current.setAttribute(
          "transform",
          `rotate(${p.lLowerArm.toFixed(1)} 40 51)`
        );
      }
      if (rUpperArmRef.current) {
        rUpperArmRef.current.setAttribute(
          "transform",
          `rotate(${p.rUpperArm.toFixed(1)} 40 37)`
        );
      }
      if (rLowerArmRef.current) {
        rLowerArmRef.current.setAttribute(
          "transform",
          `rotate(${p.rLowerArm.toFixed(1)} 40 51)`
        );
      }
      if (lUpperLegRef.current) {
        lUpperLegRef.current.setAttribute(
          "transform",
          `rotate(${p.lUpperLeg.toFixed(1)} 40 58)`
        );
      }
      if (lLowerLegRef.current) {
        lLowerLegRef.current.setAttribute(
          "transform",
          `rotate(${p.lLowerLeg.toFixed(1)} 40 73)`
        );
      }
      if (rUpperLegRef.current) {
        rUpperLegRef.current.setAttribute(
          "transform",
          `rotate(${p.rUpperLeg.toFixed(1)} 40 58)`
        );
      }
      if (rLowerLegRef.current) {
        rLowerLegRef.current.setAttribute(
          "transform",
          `rotate(${p.rLowerLeg.toFixed(1)} 40 73)`
        );
      }
      if (swordRef.current) {
        swordRef.current.style.display = p.showSword ? "block" : "none";
        swordRef.current.setAttribute(
          "transform",
          `rotate(${p.swordAngle.toFixed(1)} 40 64)`
        );
      }
      if (swingArcRef.current) {
        swingArcRef.current.style.display = p.swingArc ? "block" : "none";
      }
      if (chalkboardRef.current) {
        chalkboardRef.current.style.display = p.showChalkboard ? "block" : "none";
      }
    },
    setBadge(text: string | null) {
      if (!badgeRef.current) return;
      if (text) {
        badgeRef.current.textContent = text;
        badgeRef.current.style.opacity = "1";
      } else {
        badgeRef.current.style.opacity = "0";
      }
    },
    setChalkboardText(text: string | null) {
      if (!chalkboardTextRef.current) return;
      chalkboardTextRef.current.textContent = text ? text.slice(0, 12) : "";
    },
  }));

  return (
    <div
      ref={rootRef}
      onPointerDown={onPointerDown}
      role="button"
      tabIndex={-1}
      aria-label="Interactive stickman character (drag to pick up)"
      className="fixed top-0 left-0 z-40 h-[92px] w-[80px] select-none touch-none cursor-grab active:cursor-grabbing"
      style={{ willChange: "transform" }}
    >
      {/* Micro speech/reaction callout */}
      <div
        ref={badgeRef}
        className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#25221F]/35 bg-[#F3EFE6]/95 px-2 py-0.5 font-hand-body text-xs text-[#25221F] opacity-0 transition-opacity duration-150"
      />

      <svg
        viewBox="0 0 80 96"
        className="h-full w-full overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle hand-drawn pencil wobble */}
          <filter id="stickman-pencil" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.06"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.15"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        {/* Ground shadow */}
        <ellipse
          cx="40"
          cy="90"
          rx="12"
          ry="2.5"
          fill="#25221F"
          fillOpacity="0.12"
        />

        <g
          ref={bodyScaleRef}
          filter="url(#stickman-pencil)"
          stroke="#25221F"
          strokeWidth="2.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Back Leg (Left) */}
          <g ref={lUpperLegRef}>
            <path d="M40 58 Q39 65 40 73" />
            <g ref={lLowerLegRef}>
              <path d="M40 73 Q40.5 80 40 88" />
              <path d="M40 88 L44 88" />
            </g>
          </g>

          {/* Front Leg (Right) */}
          <g ref={rUpperLegRef}>
            <path d="M40 58 Q41 65 40 73" />
            <g ref={rLowerLegRef}>
              <path d="M40 73 Q39.5 80 40 88" />
              <path d="M40 88 L44.5 88" />
            </g>
          </g>

          {/* Torso + Upper Body */}
          <g ref={torsoRef}>
            {/* Back Arm (Left) */}
            <g ref={lUpperArmRef}>
              <path d="M40 37 Q39 44 40 51" />
              <g ref={lLowerArmRef}>
                <path d="M40 51 Q40.5 57 40 63" />
                {/* Optional Mini Chalkboard when inspecting Stack */}
                <g ref={chalkboardRef} style={{ display: "none" }}>
                  <rect
                    x="22"
                    y="49"
                    width="36"
                    height="20"
                    rx="2"
                    fill="#25221F"
                    stroke="#777168"
                    strokeWidth="1.5"
                  />
                  <text
                    ref={chalkboardTextRef}
                    x="40"
                    y="62"
                    textAnchor="middle"
                    fill="#F3EFE6"
                    stroke="none"
                    fontSize="8.5"
                    fontFamily="var(--font-hand-body), sans-serif"
                  >
                    C#
                  </text>
                </g>
              </g>
            </g>

            {/* Spine */}
            <path d="M40 34 Q39.3 46 40 58" />

            {/* Head */}
            <g ref={headRef}>
              <path
                d="M40 12 C46.8 11.8, 50.5 16.8, 50.2 22.8 C49.9 28.8, 45.2 32.5, 39.8 32.3 C34.1 32.1, 30.2 27.9, 30.4 22.1 C30.6 16.4, 34.8 12.2, 40 12 Z"
                fill="#F3EFE6"
              />
              {/* Eyes */}
              <g ref={eyesOpenRef}>
                <circle cx="38.2" cy="21.5" r="1.15" fill="#25221F" stroke="none" />
                <circle cx="44.2" cy="21.5" r="1.15" fill="#25221F" stroke="none" />
              </g>
              <g ref={eyesBlinkRef} style={{ display: "none" }}>
                <path d="M36.8 21.5 L39.8 21.5" strokeWidth="1.5" />
                <path d="M42.8 21.5 L45.8 21.5" strokeWidth="1.5" />
              </g>
            </g>

            {/* Front Arm (Right) + Sword */}
            <g ref={rUpperArmRef}>
              <path d="M40 37 Q41 44 40 51" />
              <g ref={rLowerArmRef}>
                <path d="M40 51 Q39.5 57 40 63" />
                {/* Stickman's tiny drawn sword */}
                <g ref={swordRef} style={{ display: "none" }}>
                  <line x1="36" y1="63" x2="44" y2="63" stroke="#777168" strokeWidth="2" />
                  <path
                    d="M40 63 L40 36 L42.5 39 L40 33 L37.5 39 L40 36"
                    fill="#F3EFE6"
                    stroke="#25221F"
                    strokeWidth="1.8"
                  />
                  {/* Action swing arc */}
                  <path
                    ref={swingArcRef}
                    d="M44 35 Q58 46 48 62"
                    stroke="#D97736"
                    strokeWidth="1.8"
                    strokeDasharray="3 3"
                    style={{ display: "none" }}
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
});
