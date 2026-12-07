"use client";

import React, { useEffect, useRef } from "react";
import { StickmanCharacter, type StickmanRigHandle } from "./StickmanCharacter";
import type {
  CombatOutcome,
  StickmanAnimState,
  StickmanExternalEvent,
  StickmanJointPose,
} from "./types";

interface StickmanControllerProps {
  hasSword: boolean;
  externalEvent: StickmanExternalEvent | null;
  onSlashAt?: (x: number, y: number, radius: number, dirX: number) => void;
  onCombatOutcome?: (outcome: CombatOutcome) => void;
  onHpChange?: (stickmanHp: number, playerHp: number) => void;
  onThrowStateChange?: (isThrowing: boolean) => void;
  onWritingChange?: (isWriting: boolean) => void;
  onScreenShake?: () => void;
  onExitCombat?: () => void;
}

const LINE_SPACING = 32;
const FEET_OFFSET = 88;
export const MAX_DUEL_HP = 12;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function pickWeightedAutonomous():
  | "idle"
  | "walk"
  | "sit"
  | "look"
  | "climb"
  | "jump"
  | "run" {
  const r = Math.random();
  if (r < 0.35) return "idle";
  if (r < 0.60) return "walk";
  if (r < 0.70) return "sit";
  if (r < 0.80) return "look";
  if (r < 0.90) return "climb";
  if (r < 0.95) return "jump";
  return "run";
}

function getMiddleRuledLineDocY(): number {
  const midViewY = window.scrollY + window.innerHeight * 0.52;
  return Math.round(midViewY / LINE_SPACING) * LINE_SPACING;
}

function getVisibleRuledLines(): number[] {
  const scrollY = window.scrollY;
  const minDocY = scrollY + 96;
  const maxDocY = scrollY + window.innerHeight - 24;
  const firstK = Math.ceil(minDocY / LINE_SPACING);
  const lastK = Math.floor(maxDocY / LINE_SPACING);
  const lines: number[] = [];
  for (let k = firstK; k <= lastK; k++) {
    lines.push(k * LINE_SPACING);
  }
  return lines;
}

function getClimbablePlatforms(): Array<{
  docY: number;
  left: number;
  right: number;
}> {
  const els = document.querySelectorAll<HTMLElement>('[data-climbable="true"]');
  const scrollY = window.scrollY;
  const result: Array<{ docY: number; left: number; right: number }> = [];
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > 76 && r.top < window.innerHeight - 72 && r.width > 40) {
      result.push({
        docY: r.top + scrollY,
        left: Math.max(16, r.left),
        right: Math.min(window.innerWidth - 96, r.right - 24),
      });
    }
  });
  return result;
}

type FightSubPhase =
  | "stance"
  | "prep"
  | "accel"
  | "impact"
  | "followThrough"
  | "recovery"
  | "block"
  | "dodge"
  | "recoil";

function computeTargetPose(
  state: StickmanAnimState,
  t: number,
  vx: number,
  _vy: number,
  swingAngle: number,
  fightSubPhase: FightSubPhase,
  isMovingHoriz: boolean
): Omit<
  StickmanJointPose,
  | "x"
  | "y"
  | "facing"
  | "eyeOffsetX"
  | "eyeOffsetY"
  | "blink"
  | "bodyRotation"
  | "boardLift"
> {
  switch (state) {
    case "walk": {
      const c = Math.sin(t * 7.5);
      const s = Math.cos(t * 7.5);
      return {
        lean: 5,
        scaleX: 1,
        scaleY: 1 + Math.abs(s) * 0.02,
        headTilt: -2,
        lUpperArm: -c * 28,
        lLowerArm: -12 + Math.max(0, -c) * 18,
        rUpperArm: c * 28,
        rLowerArm: -12 + Math.max(0, c) * 18,
        lUpperLeg: c * 32,
        lLowerLeg: Math.max(0, -s) * 26,
        rUpperLeg: -c * 32,
        rLowerLeg: Math.max(0, s) * 26,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "run": {
      const c = Math.sin(t * 14);
      const s = Math.cos(t * 14);
      return {
        lean: 18,
        scaleX: 1.03,
        scaleY: 0.97 + Math.abs(s) * 0.04,
        headTilt: -8,
        lUpperArm: -c * 55,
        lLowerArm: -42,
        rUpperArm: c * 55,
        rLowerArm: -42,
        lUpperLeg: c * 52,
        lLowerLeg: Math.max(0, -s) * 55 + 10,
        rUpperLeg: -c * 52,
        rLowerLeg: Math.max(0, s) * 55 + 10,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "climb": {
      const c = Math.sin(t * 9);
      return {
        lean: 8,
        scaleX: 0.98,
        scaleY: 1.02,
        headTilt: -10,
        lUpperArm: -140 + c * 28,
        lLowerArm: -35,
        rUpperArm: -140 - c * 28,
        rLowerArm: -35,
        lUpperLeg: -35 - c * 22,
        lLowerLeg: 48,
        rUpperLeg: -35 + c * 22,
        rLowerLeg: 48,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "jump":
      return {
        lean: 6,
        scaleX: 0.91,
        scaleY: 1.1,
        headTilt: -6,
        lUpperArm: -120,
        lLowerArm: -20,
        rUpperArm: -135,
        rLowerArm: -18,
        lUpperLeg: -22,
        lLowerLeg: 35,
        rUpperLeg: 18,
        rLowerLeg: 28,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "fall":
    case "throw": {
      const flail = Math.sin(t * 16) * 20;
      return {
        lean: clamp(vx * 0.04, -18, 18),
        scaleX: 0.94,
        scaleY: 1.07,
        headTilt: 10,
        lUpperArm: -148 + flail,
        lLowerArm: -15,
        rUpperArm: -148 - flail,
        rLowerArm: -15,
        lUpperLeg: -20 + flail * 0.65,
        lLowerLeg: 24,
        rUpperLeg: 20 - flail * 0.65,
        rLowerLeg: 30,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "lie":
      return {
        lean: 72,
        scaleX: 1.06,
        scaleY: 0.9,
        headTilt: 16,
        lUpperArm: 35,
        lLowerArm: 10,
        rUpperArm: -40,
        rLowerArm: -15,
        lUpperLeg: 18,
        lLowerLeg: 14,
        rUpperLeg: -8,
        rLowerLeg: 18,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "land":
      return {
        lean: 9,
        scaleX: 1.18,
        scaleY: 0.81,
        headTilt: 8,
        lUpperArm: 32,
        lLowerArm: -24,
        rUpperArm: -28,
        rLowerArm: -24,
        lUpperLeg: -30,
        lLowerLeg: 50,
        rUpperLeg: 26,
        rLowerLeg: 44,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "drag": {
      const kick = Math.sin(t * 11) * 18;
      const sway = clamp(-vx * 0.08, -28, 28);
      return {
        lean: sway,
        scaleX: 0.96,
        scaleY: 1.04,
        headTilt: -sway * 0.4,
        lUpperArm: -155 + sway * 0.45,
        lLowerArm: -12,
        rUpperArm: -155 + sway * 0.45,
        rLowerArm: -12,
        lUpperLeg: -14 + kick + sway * 0.45,
        lLowerLeg: 22,
        rUpperLeg: 14 - kick + sway * 0.45,
        rLowerLeg: 26,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "hang":
      return {
        lean: swingAngle,
        scaleX: 0.97,
        scaleY: 1.03,
        headTilt: -swingAngle * 0.35,
        lUpperArm: -170,
        lLowerArm: -6,
        rUpperArm: -170,
        rLowerArm: -6,
        lUpperLeg: -6 + swingAngle * 0.4,
        lLowerLeg: 14,
        rUpperLeg: 8 + swingAngle * 0.4,
        rLowerLeg: 18,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "drawSword":
      return {
        lean: -6,
        scaleX: 1.02,
        scaleY: 0.98,
        headTilt: -4,
        lUpperArm: 24,
        lLowerArm: -25,
        rUpperArm: -145,
        rLowerArm: -45,
        lUpperLeg: -14,
        lLowerLeg: 12,
        rUpperLeg: 16,
        rLowerLeg: 8,
        swordAngle: -35,
        showSword: true,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "fight":
    case "block":
    case "dodge": {
      const legStride = isMovingHoriz ? Math.sin(t * 13) * 38 : 0;
      const bob = Math.sin(t * 6) * 3;
      if (fightSubPhase === "prep") {
        return {
          lean: -14,
          scaleX: 0.96,
          scaleY: 1.03,
          headTilt: -6,
          lUpperArm: 34,
          lLowerArm: -20,
          rUpperArm: -145,
          rLowerArm: -28,
          lUpperLeg: -20 + legStride,
          lLowerLeg: 18,
          rUpperLeg: 20 - legStride,
          rLowerLeg: 14,
          swordAngle: -48,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightSubPhase === "accel" || fightSubPhase === "impact") {
        return {
          lean: 20,
          scaleX: 1.06,
          scaleY: 0.95,
          headTilt: -6,
          lUpperArm: 40,
          lLowerArm: -24,
          rUpperArm: -48,
          rLowerArm: -6,
          lUpperLeg: -26 + legStride,
          lLowerLeg: 20,
          rUpperLeg: 28 - legStride,
          rLowerLeg: 14,
          swordAngle: 56,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: true,
        };
      }
      if (fightSubPhase === "followThrough") {
        return {
          lean: 12,
          scaleX: 1.02,
          scaleY: 0.98,
          headTilt: 2,
          lUpperArm: 26,
          lLowerArm: -18,
          rUpperArm: -16,
          rLowerArm: -12,
          lUpperLeg: -18 + legStride,
          lLowerLeg: 16,
          rUpperLeg: 18 - legStride,
          rLowerLeg: 14,
          swordAngle: 72,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightSubPhase === "block" || state === "block") {
        return {
          lean: -10,
          scaleX: 1.03,
          scaleY: 0.94,
          headTilt: 4,
          lUpperArm: -52,
          lLowerArm: -52,
          rUpperArm: -98,
          rLowerArm: -35,
          lUpperLeg: -20 + legStride * 0.6,
          lLowerLeg: 22,
          rUpperLeg: 20 - legStride * 0.6,
          rLowerLeg: 20,
          swordAngle: -22,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightSubPhase === "dodge" || state === "dodge") {
        return {
          lean: -20,
          scaleX: 0.94,
          scaleY: 1.05,
          headTilt: 6,
          lUpperArm: -60,
          lLowerArm: -25,
          rUpperArm: -45,
          rLowerArm: -30,
          lUpperLeg: -28,
          lLowerLeg: 32,
          rUpperLeg: 14,
          rLowerLeg: 24,
          swordAngle: -10,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightSubPhase === "recoil") {
        return {
          lean: -22,
          scaleX: 1.05,
          scaleY: 0.92,
          headTilt: -14,
          lUpperArm: -80,
          lLowerArm: -15,
          rUpperArm: -30,
          rLowerArm: -20,
          lUpperLeg: -24,
          lLowerLeg: 28,
          rUpperLeg: 22,
          rLowerLeg: 24,
          swordAngle: -32,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      return {
        lean: (isMovingHoriz ? 12 : 7) + bob * 0.4,
        scaleX: 1,
        scaleY: 0.98 + bob * 0.005,
        headTilt: -3,
        lUpperArm: 28,
        lLowerArm: -35,
        rUpperArm: -78 + bob * 2,
        rLowerArm: -30,
        lUpperLeg: -18 + legStride,
        lLowerLeg: 16,
        rUpperLeg: 18 - legStride,
        rLowerLeg: 14,
        swordAngle: 12,
        showSword: true,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "victory": {
      const cheer = Math.sin(t * 8) * 14;
      return {
        lean: -4,
        scaleX: 1.02,
        scaleY: 1 + Math.abs(Math.sin(t * 4)) * 0.04,
        headTilt: -8,
        lUpperArm: -145 + cheer,
        lLowerArm: -16,
        rUpperArm: -152 - cheer,
        rLowerArm: -12,
        lUpperLeg: -10,
        lLowerLeg: 6,
        rUpperLeg: 10,
        rLowerLeg: 6,
        swordAngle: -10,
        showSword: true,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "defeat": {
      const sigh = Math.sin(t * 2) * 3;
      return {
        lean: 26 + sigh,
        scaleX: 1.05,
        scaleY: 0.88 - sigh * 0.01,
        headTilt: 22,
        lUpperArm: 20,
        lLowerArm: -12,
        rUpperArm: 26,
        rLowerArm: -10,
        lUpperLeg: -68,
        lLowerLeg: 66,
        rUpperLeg: -62,
        rLowerLeg: 60,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "chalkboard":
      // Front-facing pose gripping both sides of the board!
      return {
        lean: 0,
        scaleX: 1,
        scaleY: 1,
        headTilt: 0,
        lUpperArm: 52,
        lLowerArm: -48,
        rUpperArm: -52,
        rLowerArm: 48,
        lUpperLeg: -8,
        lLowerLeg: 4,
        rUpperLeg: 8,
        rLowerLeg: 4,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: true,
        swingArc: false,
      };
    case "write": {
      const scribble = Math.sin(t * 18) * 14;
      return {
        lean: 10,
        scaleX: 1,
        scaleY: 0.99,
        headTilt: 6,
        lUpperArm: 16,
        lLowerArm: -18,
        rUpperArm: -74 + scribble * 0.5,
        rLowerArm: -28 + scribble * 0.9,
        lUpperLeg: -8,
        lLowerLeg: 6,
        rUpperLeg: 8,
        rLowerLeg: 6,
        swordAngle: 0,
        showSword: false,
        showPen: true,
        penAngle: -16 + scribble * 0.4,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "interact": {
      const poke = Math.sin(t * 10) * 10;
      return {
        lean: 8,
        scaleX: 1,
        scaleY: 1,
        headTilt: -5,
        lUpperArm: 14,
        lLowerArm: -10,
        rUpperArm: -95 + poke,
        rLowerArm: -15,
        lUpperLeg: -8,
        lLowerLeg: 6,
        rUpperLeg: 10,
        rLowerLeg: 6,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "sit":
      return {
        lean: -6,
        scaleX: 1,
        scaleY: 0.94,
        headTilt: Math.sin(t * 1.4) * 4,
        lUpperArm: 18,
        lLowerArm: -28,
        rUpperArm: -14,
        rLowerArm: -28,
        lUpperLeg: -72,
        lLowerLeg: 68,
        rUpperLeg: -66,
        rLowerLeg: 64,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "look":
      return {
        lean: 0,
        scaleX: 1,
        scaleY: 1,
        headTilt: Math.sin(t * 2.2) * 10,
        lUpperArm: 14,
        lLowerArm: -12,
        rUpperArm: -82,
        rLowerArm: -55,
        lUpperLeg: -6,
        lLowerLeg: 4,
        rUpperLeg: 6,
        rLowerLeg: 4,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "sleep": {
      const snore = Math.sin(t * 1.8);
      return {
        lean: 12,
        scaleX: 1 + snore * 0.02,
        scaleY: 0.9 - snore * 0.02,
        headTilt: 18 + snore * 3,
        lUpperArm: 12,
        lLowerArm: -30,
        rUpperArm: -12,
        rLowerArm: -30,
        lUpperLeg: -68,
        lLowerLeg: 65,
        rUpperLeg: -64,
        rLowerLeg: 62,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "wave": {
      const w = Math.sin(t * 9) * 24;
      return {
        lean: -2,
        scaleX: 1,
        scaleY: 1,
        headTilt: -5,
        lUpperArm: 14,
        lLowerArm: -8,
        rUpperArm: -142 + w,
        rLowerArm: -24 + w * 0.5,
        lUpperLeg: -6,
        lLowerLeg: 4,
        rUpperLeg: 6,
        rLowerLeg: 4,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "tired": {
      const pant = Math.sin(t * 5) * 3;
      return {
        lean: 18 + pant * 0.5,
        scaleX: 1.02,
        scaleY: 0.95 - pant * 0.01,
        headTilt: 14,
        lUpperArm: 10,
        lLowerArm: -40,
        rUpperArm: 14,
        rLowerArm: -40,
        lUpperLeg: -14,
        lLowerLeg: 22,
        rUpperLeg: 14,
        rLowerLeg: 20,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "idle":
    default: {
      const breathe = Math.sin(t * 2.1);
      return {
        lean: breathe * 1.4,
        scaleX: 1,
        scaleY: 1 + breathe * 0.012,
        headTilt: Math.sin(t * 0.9) * 3,
        lUpperArm: 12 + breathe * 2,
        lLowerArm: -6,
        rUpperArm: -12 - breathe * 2,
        rLowerArm: -6,
        lUpperLeg: -5,
        lLowerLeg: 4,
        rUpperLeg: 5,
        rLowerLeg: 4,
        swordAngle: 0,
        showSword: false,
        showPen: true,
        penAngle: -8,
        showChalkboard: false,
        swingArc: false,
      };
    }
  }
}

export function StickmanController({
  hasSword,
  externalEvent,
  onSlashAt,
  onCombatOutcome,
  onHpChange,
  onThrowStateChange,
  onWritingChange,
  onScreenShake,
  onExitCombat,
}: StickmanControllerProps) {
  const rigRef = useRef<StickmanRigHandle>(null);
  const sparkRef = useRef<SVGSVGElement>(null);

  const hasSwordRef = useRef(hasSword);
  hasSwordRef.current = hasSword;
  const onSlashAtRef = useRef(onSlashAt);
  onSlashAtRef.current = onSlashAt;
  const onCombatOutcomeRef = useRef(onCombatOutcome);
  onCombatOutcomeRef.current = onCombatOutcome;
  const onHpChangeRef = useRef(onHpChange);
  onHpChangeRef.current = onHpChange;
  const onThrowChangeRef = useRef(onThrowStateChange);
  onThrowChangeRef.current = onThrowStateChange;
  const onWritingChangeRef = useRef(onWritingChange);
  onWritingChangeRef.current = onWritingChange;
  const onScreenShakeRef = useRef(onScreenShake);
  onScreenShakeRef.current = onScreenShake;

  const simRef = useRef({
    x: 160,
    y: 300,
    docY: 400,
    vx: 0,
    vy: 0,
    angVel: 0,
    bodyRotation: 0,
    facing: 1 as 1 | -1,
    animState: "idle" as StickmanAnimState,
    stateTimer: 0,
    aiNextSwitch: 2.2,
    targetX: null as number | null,
    targetDocY: null as number | null,
    targetMode: "none" as
      | "none"
      | "roam"
      | "climb"
      | "sitWord"
      | "cursor"
      | "interact"
      | "chalkboard"
      | "write"
      | "inspect",
    isGrounded: true,
    isDragging: false,
    isHanging: false,
    isThrown: false,
    dragHoldTime: 0,
    dragOffsetX: 0,
    dragOffsetY: 0,
    swingAngle: 0,
    swingVel: 0,
    cursorX: 300,
    cursorY: 200,
    cursorSpeed: 0,
    lastActiveTime: 0,
    sprintDistance: 0,
    blinkTimer: 2.4,
    isBlinking: false,
    fightSubPhase: "stance" as FightSubPhase,
    fightTimer: 0,
    swordDrawn: false,
    stickmanHp: MAX_DUEL_HP,
    playerHp: MAX_DUEL_HP,
    outcome: "none" as CombatOutcome,
    chalkTitle: null as string | null,
    boardLift: 0,
    badgeTimer: 0,
    sparkTimer: 0,
    isWritingActive: false,
    pose: {
      x: 160,
      y: 300,
      facing: 1 as 1 | -1,
      bodyRotation: 0,
      lean: 0,
      scaleX: 1,
      scaleY: 1,
      headTilt: 0,
      eyeOffsetX: 0,
      eyeOffsetY: 0,
      blink: false,
      lUpperArm: 12,
      lLowerArm: -6,
      rUpperArm: -12,
      rLowerArm: -6,
      lUpperLeg: -5,
      lLowerLeg: 4,
      rUpperLeg: 5,
      rLowerLeg: 4,
      swordAngle: 0,
      showSword: false,
      showPen: true,
      penAngle: -8,
      showChalkboard: false,
      boardLift: 0,
      swingArc: false,
    } as StickmanJointPose,
  });

  const setBadge = (text: string | null, duration = 1.4) => {
    simRef.current.badgeTimer = text ? duration : 0;
    rigRef.current?.setBadge(text);
  };

  // Zero-re-render imperative combat spark
  const showSpark = (x: number, y: number) => {
    if (!sparkRef.current) return;
    simRef.current.sparkTimer = 0.18;
    sparkRef.current.style.display = "block";
    sparkRef.current.style.transform = `translate3d(${(x - 18).toFixed(1)}px, ${(y - 18).toFixed(1)}px, 0) scale(1)`;
  };

  useEffect(() => {
    if (!externalEvent) return;
    const sim = simRef.current;
    if (
      sim.outcome !== "none" ||
      hasSwordRef.current ||
      sim.isDragging ||
      sim.isHanging
    ) {
      return;
    }

    if (externalEvent.type === "nav-click") {
      sim.chalkTitle = null;
      sim.isWritingActive = false;
      onWritingChangeRef.current?.(false);
      sim.targetX = clamp(
        (externalEvent.targetX ?? sim.x) - 40,
        16,
        window.innerWidth - 96
      );
      sim.targetMode = "interact";
      setBadge("on it!", 1.0);
    } else if (externalEvent.type === "inspect-tech") {
      sim.chalkTitle = externalEvent.label ?? null;
      sim.isWritingActive = false;
      onWritingChangeRef.current?.(false);
      rigRef.current?.setChalkboardContent(
        externalEvent.label ?? null,
        externalEvent.description ?? null
      );
      sim.targetX = clamp(
        (externalEvent.targetX ?? sim.x) - 40,
        24,
        window.innerWidth - 104
      );
      sim.targetMode = "chalkboard";
      sim.animState = "chalkboard";
    } else if (externalEvent.type === "clear-tech") {
      sim.chalkTitle = null;
      sim.targetMode = "none";
      sim.animState = "idle";
    } else if (
      externalEvent.type === "annotate-item" &&
      externalEvent.annotation
    ) {
      const r = externalEvent.annotation.rect;
      const preferX =
        r.right + 70 < window.innerWidth
          ? r.right - 24
          : Math.max(16, r.left - 55);
      sim.targetX = clamp(preferX, 16, window.innerWidth - 96);
      sim.targetDocY =
        Math.round((r.top + window.scrollY + 56) / LINE_SPACING) * LINE_SPACING;
      sim.targetMode = "write";
      sim.isWritingActive = false;
      onWritingChangeRef.current?.(false);
      setBadge("jotting...", 1.0);
    } else if (externalEvent.type === "clear-annotate") {
      sim.isWritingActive = false;
      onWritingChangeRef.current?.(false);
      if (sim.animState === "write") {
        sim.animState = "idle";
        sim.targetMode = "none";
      }
    } else if (externalEvent.type === "inspect-project") {
      if (externalEvent.targetX !== undefined) {
        sim.targetX = clamp(
          externalEvent.targetX - 40,
          16,
          window.innerWidth - 96
        );
        sim.targetMode = "inspect";
      }
    } else if (externalEvent.type === "open-details") {
      sim.vy = -270;
      sim.isGrounded = false;
      sim.animState = "jump";
      setBadge("ooh!", 1.0);
    } else if (externalEvent.type === "inspect-contrib") {
      setBadge(externalEvent.label ?? "nice!", 0.85);
    } else if (externalEvent.type === "wave-goodbye") {
      sim.animState = "wave";
      sim.stateTimer = 2.0;
      setBadge("see ya!", 1.8);
    }
  }, [externalEvent]);

  useEffect(() => {
    const sim = simRef.current;
    if (hasSword) {
      sim.swordDrawn = true;
      sim.stickmanHp = MAX_DUEL_HP;
      sim.playerHp = MAX_DUEL_HP;
      onHpChangeRef.current?.(MAX_DUEL_HP, MAX_DUEL_HP);
      sim.outcome = "none";
      sim.fightSubPhase = "stance";
      sim.fightTimer = 0.25;
      sim.chalkTitle = null;
      sim.isWritingActive = false;
      onWritingChangeRef.current?.(false);
      rigRef.current?.setSpeechBubble(null);
      sim.animState = "drawSword";
      sim.stateTimer = 0.45;
      setBadge("en garde!", 1.4);
    } else if (sim.swordDrawn) {
      sim.swordDrawn = false;
      sim.outcome = "none";
      sim.animState = "idle";
      sim.bodyRotation = 0;
      rigRef.current?.setSpeechBubble(null);
      setBadge("phew!", 1.1);
    }
  }, [hasSword]);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const sim = simRef.current;

    const snapToMiddleLine = () => {
      sim.docY = getMiddleRuledLineDocY();
      sim.y = sim.docY - window.scrollY - FEET_OFFSET;
      sim.isGrounded = true;
    };

    snapToMiddleLine();
    sim.x = clamp(window.innerWidth * 0.78, 24, window.innerWidth - 104);
    sim.lastActiveTime = performance.now() / 1000;

    let lastScrollY = window.scrollY;
    let scrollStopTimer: number | null = null;
    let scrollBurstDelta = 0;

    const handleResize = () => {
      sim.x = clamp(sim.x, 12, Math.max(20, window.innerWidth - 92));
      if (sim.isGrounded) {
        const viewY = sim.docY - window.scrollY - FEET_OFFSET;
        if (viewY < 50 || viewY > window.innerHeight - 94) {
          snapToMiddleLine();
        }
      }
    };

    // Jump to middle page ruled line AFTER user stops scrolling fast!
    const handleScroll = () => {
      const currScrollY = window.scrollY;
      scrollBurstDelta += Math.abs(currScrollY - lastScrollY);
      lastScrollY = currScrollY;

      if (sim.isDragging || sim.isHanging || sim.outcome !== "none") return;

      if (scrollStopTimer) window.clearTimeout(scrollStopTimer);
      scrollStopTimer = window.setTimeout(() => {
        const viewFeetY = sim.docY - window.scrollY;
        const offScreen =
          viewFeetY < 100 || viewFeetY > window.innerHeight - 24;
        const fastScroll = scrollBurstDelta > 160;
        scrollBurstDelta = 0;

        if ((offScreen || fastScroll) && sim.isGrounded) {
          const middleDocY = getMiddleRuledLineDocY();
          const goingDown = middleDocY > sim.docY;
          sim.targetDocY = middleDocY;
          sim.isGrounded = false;
          sim.vy = goingDown ? -260 : -420;
          sim.animState = "jump";
          setBadge("whew!", 0.7);
        }
      }, 130);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const dx = e.clientX - sim.cursorX;
      sim.cursorX = e.clientX;
      sim.cursorY = e.clientY;
      sim.cursorSpeed = Math.abs(dx);
      sim.lastActiveTime = performance.now() / 1000;

      if (
        hasSwordRef.current &&
        sim.outcome === "none" &&
        sim.cursorSpeed > 18
      ) {
        onSlashAtRef.current?.(e.clientX, e.clientY, 85, dx >= 0 ? 1 : -1);
      }

      if (sim.isDragging) {
        sim.vx = clamp(dx * 34, -950, 950);
        if (sim.isHanging) {
          sim.x = clamp(e.clientX - 40, 8, window.innerWidth - 88);
          sim.y = clamp(e.clientY - 12, 8, window.innerHeight - 96);
          sim.swingVel += clamp(-dx * 0.45, -18, 18);
        } else {
          sim.x = clamp(
            e.clientX - sim.dragOffsetX,
            8,
            window.innerWidth - 88
          );
          sim.y = clamp(
            e.clientY - sim.dragOffsetY,
            8,
            window.innerHeight - 96
          );
        }
      }
    };

    const handlePointerUp = () => {
      if (!sim.isDragging) return;
      sim.isDragging = false;
      sim.isHanging = false;
      sim.isGrounded = false;

      const speed = Math.hypot(sim.vx, sim.vy);
      if (speed > 130) {
        sim.isThrown = true;
        onThrowChangeRef.current?.(true);
        sim.animState = "throw";
        sim.vy = clamp(-Math.abs(sim.vx) * 0.35 - 120, -680, -80);
        sim.angVel = clamp(sim.vx * 0.85, -460, 460);
      } else {
        sim.isThrown = false;
        sim.animState = "fall";
        sim.vy = 60;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!hasSwordRef.current || sim.outcome !== "none") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-stickman-ignore]")) return;

      const dirX = e.clientX >= sim.x + 40 ? 1 : -1;
      onSlashAtRef.current?.(e.clientX, e.clientY, 92, dirX);

      const dist = Math.hypot(
        e.clientX - (sim.x + 40),
        e.clientY - (sim.y + 44)
      );
      if (dist < 105 && sim.animState !== "drawSword") {
        if (sim.fightSubPhase === "block") {
          showSpark(sim.x + 40 + sim.facing * 18, sim.y + 38);
          setBadge("clang!", 0.6);
        } else {
          sim.stickmanHp = Math.max(0, sim.stickmanHp - 1);
          onHpChangeRef.current?.(sim.stickmanHp, sim.playerHp);
          sim.fightSubPhase = "recoil";
          sim.fightTimer = 0.32;
          sim.vx = -dirX * 190;
          sim.vy = -170;
          sim.isGrounded = false;
          showSpark(sim.x + 40, sim.y + 42);
          onScreenShakeRef.current?.();

          if (sim.stickmanHp <= 0) {
            sim.outcome = "user-won";
            sim.animState = "defeat";
            rigRef.current?.setSpeechBubble(
              "You're really enjoying defeating the weak, aren't you?"
            );
            onCombatOutcomeRef.current?.("user-won");
          }
        }
      }
    };

    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest("[data-stickman-ignore]")) return;
      const interactive = target.closest("a, button");
      if (!interactive) return;

      sim.lastActiveTime = performance.now() / 1000;
      if (
        hasSwordRef.current ||
        sim.isDragging ||
        sim.isHanging ||
        sim.outcome !== "none"
      ) {
        return;
      }

      const rect = interactive.getBoundingClientRect();
      sim.targetX = clamp(
        rect.left + rect.width * 0.5 - 40,
        16,
        window.innerWidth - 96
      );
      sim.targetMode = "interact";
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && hasSwordRef.current) {
        onExitCombat?.();
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("click", handleDocClick, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;
      const scrollY = window.scrollY;

      if (sim.badgeTimer > 0) {
        sim.badgeTimer -= dt;
        if (sim.badgeTimer <= 0) rigRef.current?.setBadge(null);
      }

      if (sim.sparkTimer > 0) {
        sim.sparkTimer -= dt;
        if (sim.sparkTimer <= 0 && sparkRef.current) {
          sparkRef.current.style.display = "none";
        }
      }

      sim.blinkTimer -= dt;
      if (sim.blinkTimer <= 0) {
        sim.isBlinking = !sim.isBlinking;
        sim.blinkTimer = sim.isBlinking ? 0.13 : 2.2 + Math.random() * 2.5;
      }

      // 1. Victory / Defeat
      if (sim.outcome !== "none") {
        if (!sim.isGrounded) {
          sim.vy += 1200 * dt;
          sim.y += sim.vy * dt;
          const floorY = sim.docY - scrollY - FEET_OFFSET;
          if (sim.y >= floorY) {
            sim.y = floorY;
            sim.vy = 0;
            sim.isGrounded = true;
          }
        } else {
          sim.y = sim.docY - scrollY - FEET_OFFSET;
        }
        sim.animState = sim.outcome === "stickman-won" ? "victory" : "defeat";
        sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-10 * dt));
      } else if (sim.isDragging) {
        // 2. Dragging / Hanging
        sim.dragHoldTime += dt;
        if (!sim.isHanging && sim.dragHoldTime > 0.55) {
          sim.isHanging = true;
          sim.animState = "hang";
          setBadge("wheee!", 1.2);
        }
        if (sim.isHanging) {
          const spring = -sim.swingAngle * 24;
          sim.swingVel += spring * dt;
          sim.swingVel *= Math.pow(0.08, dt);
          sim.swingAngle = clamp(sim.swingAngle + sim.swingVel * dt * 8, -32, 32);
        } else {
          sim.animState = "drag";
        }
        sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-10 * dt));
      } else if (!sim.isGrounded) {
        // 3. Airborne physics (Throwing -> fall all the way & lie down; Jumping -> target line)
        sim.vy += 1280 * dt;
        sim.x = clamp(
          sim.x + sim.vx * dt,
          12,
          Math.max(20, window.innerWidth - 92)
        );
        sim.y += sim.vy * dt;
        sim.vx *= Math.pow(0.55, dt);

        if (sim.isThrown) {
          sim.bodyRotation += sim.angVel * dt;
          sim.angVel *= Math.pow(0.65, dt);
          // Scramble any letters the thrown stickman collides with!
          onSlashAtRef.current?.(
            sim.x + 40,
            sim.y + 44,
            66,
            sim.vx >= 0 ? 1 : -1
          );
        } else {
          sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-10 * dt));
        }

        const maxFloorView = window.innerHeight - 98;
        let landedDocY: number | null = null;

        if (sim.vy > 0) {
          if (sim.isThrown) {
            // When thrown, fall naturally all the way to the lower floor (don't snap to every line!)
            if (sim.y >= maxFloorView) {
              const lines = getVisibleRuledLines();
              landedDocY =
                lines[lines.length - 1] ??
                Math.round((maxFloorView + FEET_OFFSET + scrollY) / LINE_SPACING) *
                  LINE_SPACING;
            }
          } else if (sim.targetDocY !== null) {
            const currFeetDocY = sim.y + FEET_OFFSET + scrollY;
            if (currFeetDocY >= sim.targetDocY) {
              landedDocY = sim.targetDocY;
            }
          } else if (sim.y >= maxFloorView) {
            const lines = getVisibleRuledLines();
            landedDocY =
              lines[lines.length - 1] ??
              Math.round((maxFloorView + FEET_OFFSET + scrollY) / LINE_SPACING) *
                LINE_SPACING;
          }
        }

        if (landedDocY !== null) {
          sim.docY = landedDocY;
          sim.y = sim.docY - scrollY - FEET_OFFSET;
          const wasThrown = sim.isThrown;
          const impact = sim.vy;
          sim.vy = 0;
          sim.vx = 0;
          sim.angVel = 0;
          sim.bodyRotation = 0;
          sim.isGrounded = true;
          sim.isThrown = false;
          sim.targetDocY = null;

          if (wasThrown) {
            onThrowChangeRef.current?.(false);
            sim.animState = "lie";
            sim.stateTimer = 0.65;
            setBadge("oof!", 0.8);
          } else if (impact > 240) {
            sim.animState = "land";
            sim.stateTimer = 0.24;
          } else {
            sim.animState = hasSwordRef.current ? "fight" : "idle";
          }
        } else {
          sim.animState = sim.isThrown
            ? "throw"
            : sim.vy < -20
            ? "jump"
            : "fall";
        }
      } else if (hasSwordRef.current) {
        // 4. Mobile Sword Combat (12 HP duel, zero React re-renders)
        sim.y = sim.docY - scrollY - FEET_OFFSET;
        sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-12 * dt));

        if (sim.animState === "drawSword") {
          sim.stateTimer -= dt;
          if (sim.stateTimer <= 0) sim.animState = "fight";
        } else {
          sim.animState = "fight";
          const dx = sim.cursorX - 40 - sim.x;
          const dy = sim.cursorY - 45 - sim.y;
          const dist = Math.hypot(dx, dy);
          sim.facing = dx >= 0 ? 1 : -1;

          if (dist > 82 && sim.fightSubPhase !== "recoil" && !reducedMotion) {
            const moveSpeed = sim.fightSubPhase === "dodge" ? -210 : 195;
            sim.x = clamp(
              sim.x + sim.facing * moveSpeed * dt,
              12,
              window.innerWidth - 92
            );
          } else if (dist < 48 && sim.fightSubPhase === "stance") {
            sim.x = clamp(
              sim.x - sim.facing * 140 * dt,
              12,
              window.innerWidth - 92
            );
          }

          if (dy < -110 && sim.isGrounded && Math.random() < 0.03) {
            sim.vy = -420;
            sim.isGrounded = false;
            sim.vx = sim.facing * 140;
          }

          sim.fightTimer -= dt;
          if (sim.fightTimer <= 0) {
            if (sim.fightSubPhase === "prep") {
              sim.fightSubPhase = "accel";
              sim.fightTimer = 0.09;
            } else if (sim.fightSubPhase === "accel") {
              sim.fightSubPhase = "impact";
              sim.fightTimer = 0.08;
              const hitX = sim.x + 40 + sim.facing * 32;
              const hitY = sim.y + 42;
              showSpark(hitX, hitY);
              onSlashAtRef.current?.(hitX, hitY, 90, sim.facing);

              if (Math.hypot(sim.cursorX - hitX, sim.cursorY - hitY) < 76) {
                sim.playerHp = Math.max(0, sim.playerHp - 1);
                onHpChangeRef.current?.(sim.stickmanHp, sim.playerHp);
                onScreenShakeRef.current?.();
                if (sim.playerHp <= 0) {
                  sim.outcome = "stickman-won";
                  sim.animState = "victory";
                  rigRef.current?.setSpeechBubble(
                    "HAHA! You lost! Now restore my notebook!"
                  );
                  onCombatOutcomeRef.current?.("stickman-won");
                }
              }
            } else if (sim.fightSubPhase === "impact") {
              sim.fightSubPhase = "followThrough";
              sim.fightTimer = 0.11;
            } else if (sim.fightSubPhase === "followThrough") {
              sim.fightSubPhase = "recovery";
              sim.fightTimer = 0.14;
            } else if (dist < 95 && sim.cursorSpeed > 22) {
              if (Math.random() < 0.5) {
                sim.fightSubPhase = "block";
                sim.fightTimer = 0.34;
                showSpark(sim.x + 40 + sim.facing * 18, sim.y + 38);
              } else {
                sim.fightSubPhase = "dodge";
                sim.fightTimer = 0.32;
                sim.vy = -260;
                sim.vx = -sim.facing * 200;
                sim.isGrounded = false;
              }
            } else if (dist < 115) {
              sim.fightSubPhase = "prep";
              sim.fightTimer = 0.12;
            } else {
              sim.fightSubPhase = "stance";
              sim.fightTimer = 0.18;
            }
          }
        }
      } else {
        // 5. Grounded Movement & Interactions
        sim.y = sim.docY - scrollY - FEET_OFFSET;
        sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-12 * dt));

        const boardTarget = sim.chalkTitle ? 1 : 0;
        sim.boardLift = lerp(sim.boardLift, boardTarget, 1 - Math.exp(-10 * dt));

        if (sim.chalkTitle) {
          sim.animState = "chalkboard";
          sim.facing = 1; // Always face front while holding the board!
          if (sim.targetX !== null) {
            const dx = sim.targetX - sim.x;
            if (Math.abs(dx) > 12) {
              sim.x = clamp(
                sim.x + (dx >= 0 ? 1 : -1) * 170 * dt,
                24,
                window.innerWidth - 104
              );
            } else {
              sim.targetX = null;
            }
          }
        } else if (sim.stateTimer > 0) {
          sim.stateTimer -= dt;
          if (sim.stateTimer <= 0) {
            if (sim.isWritingActive) {
              sim.isWritingActive = false;
              onWritingChangeRef.current?.(false);
            }
            sim.animState = "idle";
          }
        } else if (sim.targetX !== null) {
          const dx = sim.targetX - sim.x;
          if (Math.abs(dx) <= 10) {
            sim.targetX = null;
            if (sim.targetMode === "interact") {
              sim.animState = "interact";
              sim.stateTimer = 0.5;
            } else if (sim.targetMode === "write") {
              sim.animState = "write";
              sim.stateTimer = 2.8;
              sim.isWritingActive = true;
              onWritingChangeRef.current?.(true);
            } else if (sim.targetMode === "sitWord") {
              if (sim.targetDocY) {
                sim.docY = sim.targetDocY;
                sim.y = sim.docY - scrollY - FEET_OFFSET;
              }
              sim.animState = "sit";
              sim.stateTimer = 2.8;
            } else if (sim.targetMode === "climb") {
              sim.animState = "climb";
              sim.stateTimer = 0.55;
              if (sim.targetDocY) {
                sim.docY = sim.targetDocY;
                sim.y = sim.docY - scrollY - FEET_OFFSET;
              }
            } else {
              sim.animState = "idle";
            }
            sim.targetMode = "none";
            sim.sprintDistance = 0;
          } else {
            const run =
              sim.targetMode === "interact" ||
              (sim.targetMode === "cursor" && Math.abs(dx) > 200);
            const speed = run && !reducedMotion ? 210 : 96;
            sim.facing = dx > 0 ? 1 : -1;
            sim.x = clamp(
              sim.x + sim.facing * speed * dt,
              12,
              window.innerWidth - 92
            );
            sim.animState = run ? "run" : "walk";
            if (run) {
              sim.sprintDistance += speed * dt;
              if (sim.sprintDistance > 520) {
                sim.sprintDistance = 0;
                sim.targetX = null;
                sim.animState = "tired";
                sim.stateTimer = 1.6;
                setBadge("phew...", 1.3);
              }
            }
          }
        } else if (!reducedMotion) {
          const inactive = t - sim.lastActiveTime;
          if (inactive > 18 && sim.animState !== "sleep") {
            sim.animState = "sleep";
            setBadge("zzz...", 2.8);
          } else if (inactive <= 18 && sim.animState === "sleep") {
            sim.animState = "idle";
            setBadge(null);
          }

          if (sim.animState !== "sleep") {
            sim.aiNextSwitch -= dt;
            if (sim.aiNextSwitch <= 0) {
              const choice = pickWeightedAutonomous();
              if (choice === "idle") {
                sim.animState = "idle";
                sim.aiNextSwitch = 2.4 + Math.random() * 2.4;
              } else if (choice === "walk") {
                sim.targetX = clamp(
                  36 + Math.random() * (window.innerWidth - 120),
                  16,
                  window.innerWidth - 96
                );
                sim.targetMode = "roam";
                sim.aiNextSwitch = 3.2 + Math.random() * 2.2;
              } else if (choice === "sit") {
                // Sit on a real heading/word rather than empty air!
                const platforms = getClimbablePlatforms();
                if (platforms.length > 0) {
                  const p =
                    platforms[Math.floor(Math.random() * platforms.length)];
                  sim.targetX = clamp(
                    p.left + Math.random() * Math.max(20, p.right - p.left),
                    16,
                    window.innerWidth - 96
                  );
                  sim.targetDocY = p.docY;
                  sim.targetMode = "sitWord";
                } else {
                  sim.animState = "sit";
                  sim.stateTimer = 2.6;
                }
                sim.aiNextSwitch = 3.6;
              } else if (choice === "look") {
                sim.animState = "look";
                sim.stateTimer = 2.0;
                sim.aiNextSwitch = 2.8;
              } else if (choice === "climb") {
                const platforms = getClimbablePlatforms();
                if (platforms.length > 0) {
                  const p =
                    platforms[Math.floor(Math.random() * platforms.length)];
                  sim.targetX = clamp(
                    p.left + Math.random() * Math.max(20, p.right - p.left),
                    16,
                    window.innerWidth - 96
                  );
                  sim.targetDocY = p.docY;
                  sim.targetMode = "climb";
                  setBadge("climbing!", 1.0);
                } else {
                  sim.animState = "idle";
                }
                sim.aiNextSwitch = 3.8;
              } else if (choice === "jump") {
                const delta = Math.random() < 0.5 ? -2 : 2;
                sim.targetDocY = clamp(
                  sim.docY + delta * LINE_SPACING,
                  window.scrollY + 110,
                  window.scrollY + window.innerHeight - 28
                );
                sim.vy = -340;
                sim.vx = (Math.random() < 0.5 ? -1 : 1) * 90;
                sim.isGrounded = false;
                sim.animState = "jump";
                sim.aiNextSwitch = 2.8;
              } else {
                sim.targetX = clamp(
                  sim.cursorX - 40,
                  16,
                  window.innerWidth - 96
                );
                sim.targetMode = "cursor";
                sim.aiNextSwitch = 3.6;
              }
            }
          }
        }

        if (
          sim.animState === "idle" ||
          sim.animState === "sit" ||
          sim.animState === "look"
        ) {
          const dxCursor = sim.cursorX - (sim.x + 40);
          if (Math.abs(dxCursor) > 18) {
            sim.facing = dxCursor >= 0 ? 1 : -1;
          }
        }
      }

      const isMovingHoriz =
        hasSwordRef.current &&
        sim.outcome === "none" &&
        Math.abs(sim.cursorX - 40 - sim.x) > 82 &&
        sim.fightSubPhase !== "recoil";

      const target = computeTargetPose(
        sim.animState,
        t,
        sim.vx,
        sim.vy,
        sim.swingAngle,
        sim.fightSubPhase,
        isMovingHoriz
      );
      const blend = 1 - Math.exp(-16 * dt);
      const p = sim.pose;

      p.x = sim.x;
      p.y = sim.y;
      p.facing = sim.facing;
      p.bodyRotation = sim.bodyRotation;
      p.lean = lerp(p.lean, target.lean, blend);
      p.scaleX = lerp(p.scaleX, target.scaleX, blend);
      p.scaleY = lerp(p.scaleY, target.scaleY, blend);
      p.headTilt = lerp(p.headTilt, target.headTilt, blend);
      p.lUpperArm = lerp(p.lUpperArm, target.lUpperArm, blend);
      p.lLowerArm = lerp(p.lLowerArm, target.lLowerArm, blend);
      p.rUpperArm = lerp(p.rUpperArm, target.rUpperArm, blend);
      p.rLowerArm = lerp(p.rLowerArm, target.rLowerArm, blend);
      p.lUpperLeg = lerp(p.lUpperLeg, target.lUpperLeg, blend);
      p.lLowerLeg = lerp(p.lLowerLeg, target.lLowerLeg, blend);
      p.rUpperLeg = lerp(p.rUpperLeg, target.rUpperLeg, blend);
      p.rLowerLeg = lerp(p.rLowerLeg, target.rLowerLeg, blend);
      p.swordAngle = lerp(p.swordAngle, target.swordAngle, blend);
      p.showSword = target.showSword;
      p.showPen = target.showPen && !target.showSword && !sim.chalkTitle;
      p.penAngle = lerp(p.penAngle, target.penAngle, blend);
      p.showChalkboard = Boolean(sim.chalkTitle) && !target.showSword;
      p.boardLift = sim.boardLift;
      p.swingArc = target.swingArc;
      p.blink = sim.animState === "sleep" || sim.isBlinking;

      const ex = clamp(
        ((sim.cursorX - (sim.x + 40)) * sim.facing) / 140,
        -1.8,
        1.8
      );
      const ey = clamp((sim.cursorY - (sim.y + 22)) / 180, -1.3, 1.3);
      p.eyeOffsetX = lerp(p.eyeOffsetX, ex, blend);
      p.eyeOffsetY = lerp(p.eyeOffsetY, ey, blend);

      rigRef.current?.applyPose(p);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (scrollStopTimer) window.clearTimeout(scrollStopTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("click", handleDocClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onExitCombat]);

  const handleStickmanPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (simRef.current.outcome !== "none") return;
    e.preventDefault();
    e.stopPropagation();
    const sim = simRef.current;
    sim.isDragging = true;
    sim.isHanging = false;
    sim.isThrown = false;
    sim.dragHoldTime = 0;
    sim.dragOffsetX = e.clientX - sim.x;
    sim.dragOffsetY = e.clientY - sim.y;
    sim.targetX = null;
    sim.vy = 0;
    sim.vx = 0;
    sim.lastActiveTime = performance.now() / 1000;
    setBadge("hey!", 0.9);
  };

  return (
    <>
      <StickmanCharacter
        ref={rigRef}
        onPointerDown={handleStickmanPointerDown}
      />

      {/* Single zero-re-render imperative spark SVG */}
      <svg
        ref={sparkRef}
        viewBox="0 0 36 36"
        style={{ display: "none" }}
        className="pointer-events-none fixed top-0 left-0 z-50 h-9 w-9"
        fill="none"
      >
        <path
          d="M18 3 L20 12 L30 8 L23 16 L33 20 L22 22 L27 31 L18 24 L11 32 L14 22 L4 19 L14 15 L8 7 L16 12 Z"
          stroke="#D97736"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
}
