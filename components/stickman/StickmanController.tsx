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
  onWritingChange?: (
    isWriting: boolean,
    pos?: { x: number; y: number }
  ) => void;
  onScreenShake?: () => void;
  onExitCombat?: () => void;
}

const FEET_OFFSET = 88;
export const MAX_DUEL_HP = 12;

// Low-end / potato mobile detection
const isLowEndDevice = (): boolean => {
  if (typeof window === "undefined") return false;
  const isMobile = window.innerWidth < 768;
  const isLowMem =
    (navigator as any).deviceMemory !== undefined &&
    (navigator as any).deviceMemory! <= 2;
  const isLowEndUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );
  return isMobile && (isLowMem || isLowEndUA);
};

const LOW_END = isLowEndDevice();

const platformCacheRef = {
  platforms: [] as Array<{ y: number; left: number; right: number }>,
  lastFetch: 0,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

let lastAutonomousChoice: string = "";

function pickWeightedAutonomous():
  | "idle"
  | "walk"
  | "sit"
  | "look"
  | "climb"
  | "stretch"
  | "dance"
  | "pushup"
  | "jumpingJack"
  | "moonwalk"
  | "spin"
  | "yawn"
  | "salute"
  | "peek"
  | "jump"
  | "wave"
  | "run" {
  for (let attempt = 0; attempt < 3; attempt++) {
    const r = Math.random();
    const pick =
      r < 0.18
        ? "idle"
        : r < 0.34
        ? "walk"
        : r < 0.45
        ? "sit"
        : r < 0.53
        ? "look"
        : r < 0.61
        ? "climb"
        : r < 0.67
        ? "stretch"
        : r < 0.72
        ? "dance"
        : r < 0.76
        ? "pushup"
        : r < 0.80
        ? "jumpingJack"
        : r < 0.84
        ? "moonwalk"
        : r < 0.88
        ? "spin"
        : r < 0.91
        ? "yawn"
        : r < 0.94
        ? "salute"
        : r < 0.96
        ? "peek"
        : r < 0.98
        ? "wave"
        : r < 0.99
        ? "jump"
        : "run";
    if (pick !== lastAutonomousChoice || attempt === 2) {
      lastAutonomousChoice = pick;
      return pick;
    }
  }
  return "idle";
}

function getClimbablePlatforms(): Array<{
  y: number;
  left: number;
  right: number;
}> {
  const now = performance.now();
  if (now - platformCacheRef.lastFetch < 2000) {
    return platformCacheRef.platforms;
  }
  const els = document.querySelectorAll<HTMLElement>(
    '[data-climbable="true"], [data-destructible-card="true"]'
  );
  const result: Array<{ y: number; left: number; right: number }> = [];
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > 76 && r.top < window.innerHeight - 96 && r.width > 40) {
      result.push({
        y: r.top,
        left: Math.max(16, r.left),
        right: Math.min(window.innerWidth - 96, r.right - 24),
      });
    }
  });
  platformCacheRef.platforms = result;
  platformCacheRef.lastFetch = now;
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
  | "throwKunai"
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
        scaleY: 1 + Math.abs(s) * 0.025,
        headTilt: -2,
        lUpperArm: -c * 30,
        lLowerArm: -14 + Math.max(0, -c) * 18,
        rUpperArm: c * 30,
        rLowerArm: -14 + Math.max(0, c) * 18,
        lUpperLeg: c * 34,
        lLowerLeg: Math.max(0, -s) * 28,
        rUpperLeg: -c * 34,
        rLowerLeg: Math.max(0, s) * 28,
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
        lUpperArm: -c * 56,
        lLowerArm: -42,
        rUpperArm: c * 56,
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
        lUpperLeg: -24,
        lLowerLeg: 36,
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
        lean: 4,
        scaleX: 1,
        scaleY: 1,
        headTilt: 14,
        lUpperArm: -28,
        lLowerArm: 10,
        rUpperArm: 42,
        rLowerArm: -16,
        lUpperLeg: 6,
        lLowerLeg: 8,
        rUpperLeg: -8,
        rLowerLeg: 10,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "standUp":
      return {
        lean: 28,
        scaleX: 1.03,
        scaleY: 0.94,
        headTilt: 10,
        lUpperArm: -42,
        lLowerArm: -12,
        rUpperArm: -52,
        rLowerArm: -16,
        lUpperLeg: -36,
        lLowerLeg: 58,
        rUpperLeg: 24,
        rLowerLeg: 38,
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
      const legStride = isMovingHoriz ? Math.sin(t * 14) * 42 : 0;
      const bob = Math.sin(t * 7) * 3.5;

      if (fightSubPhase === "throwKunai") {
        return {
          lean: 16,
          scaleX: 1.03,
          scaleY: 0.97,
          headTilt: -6,
          lUpperArm: -115,
          lLowerArm: -15,
          rUpperArm: 28,
          rLowerArm: -20,
          lUpperLeg: -24,
          lLowerLeg: 22,
          rUpperLeg: 22,
          rLowerLeg: 18,
          swordAngle: 20,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightSubPhase === "prep") {
        return {
          lean: -16,
          scaleX: 0.95,
          scaleY: 1.04,
          headTilt: -6,
          lUpperArm: 36,
          lLowerArm: -22,
          rUpperArm: -150,
          rLowerArm: -30,
          lUpperLeg: -26 + legStride,
          lLowerLeg: 26,
          rUpperLeg: 24 - legStride,
          rLowerLeg: 20,
          swordAngle: -56,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightSubPhase === "accel" || fightSubPhase === "impact") {
        return {
          lean: 24,
          scaleX: 1.07,
          scaleY: 0.94,
          headTilt: -6,
          lUpperArm: 42,
          lLowerArm: -26,
          rUpperArm: -38,
          rLowerArm: -4,
          lUpperLeg: -30 + legStride,
          lLowerLeg: 24,
          rUpperLeg: 32 - legStride,
          rLowerLeg: 16,
          swordAngle: 64,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: true,
        };
      }
      if (fightSubPhase === "followThrough") {
        return {
          lean: 14,
          scaleX: 1.02,
          scaleY: 0.98,
          headTilt: 2,
          lUpperArm: 28,
          lLowerArm: -18,
          rUpperArm: -14,
          rLowerArm: -10,
          lUpperLeg: -22 + legStride,
          lLowerLeg: 22,
          rUpperLeg: 22 - legStride,
          rLowerLeg: 18,
          swordAngle: 78,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightSubPhase === "block" || state === "block") {
        // Crossed diagonal sword guard
        return {
          lean: -10,
          scaleX: 1.04,
          scaleY: 0.93,
          headTilt: 4,
          lUpperArm: -64,
          lLowerArm: -56,
          rUpperArm: -108,
          rLowerArm: -38,
          lUpperLeg: -26 + legStride * 0.5,
          lLowerLeg: 28,
          rUpperLeg: 24 - legStride * 0.5,
          rLowerLeg: 24,
          swordAngle: -75,
          showSword: true,
          showPen: false,
          penAngle: 0,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightSubPhase === "dodge" || state === "dodge") {
        return {
          lean: -22,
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
          lean: -24,
          scaleX: 1.06,
          scaleY: 0.91,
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
      // Athletic katana stance with bent knees
      return {
        lean: (isMovingHoriz ? 14 : 9) + bob * 0.4,
        scaleX: 1,
        scaleY: 0.95 + bob * 0.006,
        headTilt: -4,
        lUpperArm: -48,
        lLowerArm: -52,
        rUpperArm: -74 + bob * 2,
        rLowerArm: -38,
        lUpperLeg: -26 + legStride,
        lLowerLeg: 30,
        rUpperLeg: 24 - legStride,
        rLowerLeg: 22,
        swordAngle: 10,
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
      const sigh = Math.sin(t * 2) * 2;
      return {
        lean: 4 + sigh,
        scaleX: 1,
        scaleY: 1,
        headTilt: 14,
        lUpperArm: -28,
        lLowerArm: 10,
        rUpperArm: 42,
        rLowerArm: -16,
        lUpperLeg: 6,
        lLowerLeg: 8,
        rUpperLeg: -8,
        rLowerLeg: 10,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "chalkboard":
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
      const glide = Math.sin(t * 7.5);
      const stroke = Math.sin(t * 14);
      return {
        lean: 9,
        scaleX: 1,
        scaleY: 0.99,
        headTilt: 5 + glide * 2,
        lUpperArm: 14,
        lLowerArm: -14,
        rUpperArm: -70 + glide * 6,
        rLowerArm: -34 + stroke * 6,
        lUpperLeg: -8,
        lLowerLeg: 6,
        rUpperLeg: 8,
        rLowerLeg: 6,
        swordAngle: 0,
        showSword: false,
        showPen: true,
        penAngle: -30 + stroke * 7,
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
      // Wall-sit / hunched knees pose (forearms resting on knees like reference photo)
      return {
        lean: -10,
        scaleX: 1,
        scaleY: 0.92,
        headTilt: 6 + Math.sin(t * 1.2) * 3,
        lUpperArm: -54,
        lLowerArm: -38,
        rUpperArm: -48,
        rLowerArm: -38,
        lUpperLeg: -84,
        lLowerLeg: 90,
        rUpperLeg: -78,
        rLowerLeg: 86,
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
    case "stretch": {
      const reach = Math.sin(t * 3.2) * 8;
      return {
        lean: -8,
        scaleX: 0.96,
        scaleY: 1.06,
        headTilt: -10,
        lUpperArm: -158 - reach,
        lLowerArm: -10,
        rUpperArm: -158 - reach,
        rLowerArm: -10,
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
    case "dance": {
      const groove = Math.sin(t * 9.5);
      const bounce = Math.abs(Math.cos(t * 9.5));
      return {
        lean: groove * 12,
        scaleX: 1 + bounce * 0.04,
        scaleY: 0.95 + bounce * 0.06,
        headTilt: -groove * 10,
        lUpperArm: -95 + groove * 45,
        lLowerArm: -45,
        rUpperArm: -95 - groove * 45,
        rLowerArm: -45,
        lUpperLeg: -18 + groove * 18,
        lLowerLeg: 22,
        rUpperLeg: 18 + groove * 18,
        rLowerLeg: 22,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "pushup": {
      const pump = (Math.sin(t * 6.5) + 1) * 0.5;
      return {
        lean: 68 + pump * 12,
        scaleX: 1.02,
        scaleY: 0.94,
        headTilt: -18,
        lUpperArm: -96 + pump * 28,
        lLowerArm: 14 - pump * 28,
        rUpperArm: -96 + pump * 28,
        rLowerArm: 14 - pump * 28,
        lUpperLeg: 12,
        lLowerLeg: 6,
        rUpperLeg: 14,
        rLowerLeg: 6,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "jumpingJack": {
      const open = (Math.sin(t * 11) + 1) * 0.5;
      return {
        lean: 0,
        scaleX: 1 - open * 0.04,
        scaleY: 0.96 + open * 0.08,
        headTilt: -open * 4,
        lUpperArm: 16 - open * 165,
        lLowerArm: -8,
        rUpperArm: -16 + open * 165,
        rLowerArm: -8,
        lUpperLeg: -6 - open * 28,
        lLowerLeg: 6,
        rUpperLeg: 6 + open * 28,
        rLowerLeg: 6,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "moonwalk": {
      const c = Math.sin(t * 7);
      return {
        lean: -6,
        scaleX: 1,
        scaleY: 0.98,
        headTilt: 6,
        lUpperArm: 22 - c * 24,
        lLowerArm: -28,
        rUpperArm: -22 + c * 24,
        rLowerArm: -28,
        lUpperLeg: -c * 28,
        lLowerLeg: Math.max(0, c) * 34,
        rUpperLeg: c * 28,
        rLowerLeg: Math.max(0, -c) * 34,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "spin": {
      const s = Math.cos(t * 12);
      return {
        lean: 0,
        scaleX: Math.max(0.25, Math.abs(s)),
        scaleY: 1.03,
        headTilt: 0,
        lUpperArm: -88,
        lLowerArm: -14,
        rUpperArm: -88,
        rLowerArm: -14,
        lUpperLeg: -10,
        lLowerLeg: 14,
        rUpperLeg: 12,
        rLowerLeg: 8,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "yawn": {
      const stretch = Math.sin(t * 2.5);
      return {
        lean: -6,
        scaleX: 0.98,
        scaleY: 1.03,
        headTilt: -14,
        lUpperArm: -120 - stretch * 12,
        lLowerArm: -48,
        rUpperArm: -85,
        rLowerArm: -70,
        lUpperLeg: -4,
        lLowerLeg: 4,
        rUpperLeg: 4,
        rLowerLeg: 4,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "salute":
      return {
        lean: -2,
        scaleX: 0.98,
        scaleY: 1.02,
        headTilt: -2,
        lUpperArm: 10,
        lLowerArm: -6,
        rUpperArm: -128,
        rLowerArm: -98,
        lUpperLeg: -4,
        lLowerLeg: 2,
        rUpperLeg: 4,
        rLowerLeg: 2,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    case "panic": {
      const flail = Math.sin(t * 22) * 28;
      return {
        lean: -12,
        scaleX: 0.94,
        scaleY: 1.06,
        headTilt: -8,
        lUpperArm: -140 + flail,
        lLowerArm: -20,
        rUpperArm: -140 - flail,
        rLowerArm: -20,
        lUpperLeg: -18 + flail * 0.4,
        lLowerLeg: 28,
        rUpperLeg: 18 - flail * 0.4,
        rLowerLeg: 28,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "peek":
      return {
        lean: 24,
        scaleX: 1.04,
        scaleY: 0.86,
        headTilt: -18,
        lUpperArm: 22,
        lLowerArm: -34,
        rUpperArm: -22,
        rLowerArm: -34,
        lUpperLeg: -48,
        lLowerLeg: 76,
        rUpperLeg: -42,
        rLowerLeg: 70,
        swordAngle: 0,
        showSword: false,
        showPen: false,
        penAngle: 0,
        showChalkboard: false,
        swingArc: false,
      };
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
  const kunaiRef = useRef<SVGSVGElement>(null);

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
    floorY: 420,
    vx: 0,
    vy: 0,
    angVel: 0,
    bodyRotation: 0,
    facing: 1 as 1 | -1,
    animState: "idle" as StickmanAnimState,
    stateTimer: 0,
    aiNextSwitch: 1.8,
    targetX: null as number | null,
    targetY: null as number | null,
    targetMode: "none" as
      | "none"
      | "roam"
      | "climb"
      | "sitWord"
      | "cursor"
      | "interact"
      | "chalkboard"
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
    kunaiCooldown: 0,
    kunai: { active: false, x: 0, y: 0, vx: 0, vy: 0, angle: 0 },
    swordDrawn: false,
    stickmanHp: MAX_DUEL_HP,
    playerHp: MAX_DUEL_HP,
    outcome: "none" as CombatOutcome,
    chalkTitle: null as string | null,
    boardLift: 0,
    badgeTimer: 0,
    lastBadgeAt: 0,
    sparkTimer: 0,
    pendingSitOnLand: false,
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
    if (text) {
      const now = performance.now() / 1000;
      if (now - simRef.current.lastBadgeAt < 2.2) return;
      simRef.current.lastBadgeAt = now;
    }
    simRef.current.badgeTimer = text ? duration : 0;
    rigRef.current?.setBadge(text);
  };

  const showSpark = (x: number, y: number) => {
    if (LOW_END || !sparkRef.current) return;
    simRef.current.sparkTimer = 0.18;
    sparkRef.current.style.display = "block";
    sparkRef.current.style.transform = `translate3d(${(x - 18).toFixed(1)}px, ${(y - 18).toFixed(1)}px, 0)`;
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
      onWritingChangeRef.current?.(false);
      sim.targetX = clamp(
        (externalEvent.targetX ?? sim.x) - 40,
        16,
        window.innerWidth - 96
      );
      sim.targetY = sim.floorY;
      sim.targetMode = "interact";
      setBadge("on it!", 1.0);
    } else if (externalEvent.type === "inspect-tech") {
      sim.chalkTitle = null;
      onWritingChangeRef.current?.(false);
      sim.targetX = clamp(
        (externalEvent.targetX ?? sim.x) - 40,
        24,
        window.innerWidth - 104
      );
      sim.targetY = sim.floorY;
      sim.targetMode = "inspect";
    } else if (externalEvent.type === "clear-tech") {
      sim.chalkTitle = null;
      sim.targetMode = "none";
      sim.animState = "idle";
    } else if (externalEvent.type === "annotate-item") {
      // Only write when grounded and completely recovered (never in air or lying down!)
      if (
        !sim.isGrounded ||
        sim.isThrown ||
        sim.animState === "lie" ||
        sim.animState === "fall" ||
        sim.animState === "jump" ||
        sim.animState === "throw" ||
        sim.animState === "tired"
      ) {
        return;
      }
      sim.targetX = null;
      const writeRight = sim.x < window.innerWidth - 250;
      sim.facing = writeRight ? 1 : -1;
      sim.animState = "write";
      sim.stateTimer = 2.6;
      onWritingChangeRef.current?.(true, {
        x: writeRight ? sim.x + 68 : Math.max(16, sim.x - 216),
        y: sim.y + 30,
      });
    } else if (externalEvent.type === "clear-annotate") {
      onWritingChangeRef.current?.(false);
      if (sim.animState === "write") {
        sim.animState = "idle";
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
      sim.kunaiCooldown = 1.4;
      sim.kunai.active = false;
      if (kunaiRef.current) kunaiRef.current.style.display = "none";
      sim.chalkTitle = null;
      onWritingChangeRef.current?.(false);
      rigRef.current?.setSpeechBubble(null);
      sim.animState = "drawSword";
      sim.stateTimer = 0.45;
      rigRef.current?.setCombatPassthrough(true);
      setBadge("en garde!", 1.4);
    } else if (sim.swordDrawn) {
      sim.swordDrawn = false;
      sim.outcome = "none";
      sim.kunai.active = false;
      if (kunaiRef.current) kunaiRef.current.style.display = "none";
      sim.animState = "idle";
      sim.bodyRotation = 0;
      rigRef.current?.setCombatPassthrough(false);
      rigRef.current?.setSpeechBubble(null);
      setBadge("phew!", 1.1);
    }
  }, [hasSword]);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const lowEnd = reducedMotion || LOW_END;
    const sim = simRef.current;

    const updateFloor = () => {
      sim.floorY = window.innerHeight - 102;
      if (sim.isGrounded && sim.y > sim.floorY) {
        sim.y = sim.floorY;
      }
      sim.x = clamp(sim.x, 12, Math.max(20, window.innerWidth - 92));
    };

    updateFloor();
    sim.x = clamp(window.innerWidth * 0.78, 24, window.innerWidth - 104);
    sim.y = sim.floorY;
    sim.lastActiveTime = performance.now() / 1000;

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
      } else if (
        !hasSwordRef.current &&
        !sim.isDragging &&
        !sim.isHanging &&
        sim.isGrounded &&
        sim.outcome === "none" &&
        sim.cursorSpeed > 52 &&
        sim.animState !== "panic" &&
        Math.hypot(e.clientX - (sim.x + 40), e.clientY - (sim.y + 44)) < 110
      ) {
        sim.targetX = null;
        sim.animState = "panic";
        sim.stateTimer = 0.85;
        setBadge("woah!", 0.9);
      }

      if (sim.isDragging) {
        sim.vx = clamp(dx * 36, -1050, 1050);
        if (sim.isHanging) {
          sim.x = clamp(e.clientX - 40, 8, window.innerWidth - 88);
          sim.y = clamp(e.clientY - 12, 8, sim.floorY);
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
            sim.floorY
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
      if (speed > 115) {
        sim.isThrown = true;
        onThrowChangeRef.current?.(true);
        sim.animState = "throw";
        sim.vy = clamp(-Math.abs(sim.vx) * 0.32 - 140, -640, -100);
        sim.angVel = clamp(sim.vx * 0.85, -480, 480);
      } else {
        sim.isThrown = false;
        sim.animState = "fall";
        sim.vy = 60;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!hasSwordRef.current || sim.outcome !== "none") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-stickman-ignore], a, button")) return;

      const dirX = e.clientX >= sim.x + 40 ? 1 : -1;
      onSlashAtRef.current?.(e.clientX, e.clientY, 92, dirX);

      const dist = Math.hypot(
        e.clientX - (sim.x + 40),
        e.clientY - (sim.y + 44)
      );
      if (dist < 105 && sim.animState !== "drawSword") {
        // Stickman blocks ~45% of frontal attacks cleanly!
        if (sim.fightSubPhase === "block" || Math.random() < 0.42) {
          sim.fightSubPhase = "block";
          sim.fightTimer = 0.35;
          showSpark(sim.x + 40 + sim.facing * 18, sim.y + 38);
          setBadge("parry!", 0.65);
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
            sim.kunai.active = false;
            if (kunaiRef.current) kunaiRef.current.style.display = "none";
            rigRef.current?.setCombatPassthrough(false);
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

    const handleDblClick = (e: MouseEvent) => {
      if (
        hasSwordRef.current ||
        sim.isDragging ||
        sim.isHanging ||
        sim.outcome !== "none"
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-stickman-ignore], a, button")) return;

      // Double-clicking stickman -> happy 360 backflip!
      if (Math.hypot(e.clientX - (sim.x + 40), e.clientY - (sim.y + 44)) < 56) {
        sim.isGrounded = false;
        sim.vy = -430;
        sim.vx = 0;
        sim.angVel = -660;
        sim.isThrown = true;
        sim.animState = "jump";
        setBadge("woohoo!", 1.1);
        return;
      }

      // Double-clicking empty paper -> stickman runs over to inspect!
      sim.targetX = clamp(e.clientX - 40, 16, window.innerWidth - 96);
      sim.targetY = sim.floorY;
      sim.targetMode = "interact";
      setBadge("what's this?", 1.1);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && hasSwordRef.current) {
        onExitCombat?.();
        return;
      }
      if (
        hasSwordRef.current ||
        sim.isDragging ||
        sim.isHanging ||
        sim.outcome !== "none"
      ) {
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      sim.lastActiveTime = performance.now() / 1000;
      const key = e.key.toLowerCase();
      if (key === "d") {
        sim.targetX = null;
        sim.animState = "dance";
        sim.stateTimer = 3.2;
        setBadge("vibing!", 1.2);
      } else if (key === "p") {
        sim.targetX = null;
        sim.animState = "pushup";
        sim.stateTimer = 3.0;
        setBadge("1... 2... 3!", 1.3);
      } else if (key === "j") {
        sim.targetX = null;
        sim.animState = "jumpingJack";
        sim.stateTimer = 2.8;
        setBadge("cardio!", 1.1);
      } else if (key === "m") {
        sim.targetX = null;
        sim.animState = "moonwalk";
        sim.stateTimer = 2.6;
        setBadge("hee-hee!", 1.2);
      } else if (key === "w") {
        sim.targetX = null;
        sim.animState = "salute";
        sim.stateTimer = 1.8;
        setBadge("o7", 1.1);
      } else if (e.key === " " && sim.isGrounded) {
        sim.vy = -370;
        sim.isGrounded = false;
        sim.animState = "jump";
      } else if (e.key === "ArrowLeft" && sim.isGrounded) {
        sim.targetX = clamp(sim.x - 110, 16, window.innerWidth - 96);
        sim.targetMode = "roam";
      } else if (e.key === "ArrowRight" && sim.isGrounded) {
        sim.targetX = clamp(sim.x + 110, 16, window.innerWidth - 96);
        sim.targetMode = "roam";
      }
    };

    window.addEventListener("resize", updateFloor);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("click", handleDocClick, { passive: true });
    document.addEventListener("dblclick", handleDblClick, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;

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

      // Update thrown Kunai projectile (zero React re-renders!)
      if (sim.kunai.active && kunaiRef.current) {
        const k = sim.kunai;
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        kunaiRef.current.style.transform = `translate3d(${k.x.toFixed(1)}px, ${k.y.toFixed(1)}px, 0) rotate(${k.angle.toFixed(1)}deg)`;
        onSlashAtRef.current?.(k.x, k.y, 44, k.vx >= 0 ? 1 : -1);

        if (Math.hypot(sim.cursorX - k.x, sim.cursorY - k.y) < 28) {
          k.active = false;
          kunaiRef.current.style.display = "none";
          showSpark(sim.cursorX, sim.cursorY);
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
        } else if (
          k.x < -30 ||
          k.x > window.innerWidth + 30 ||
          k.y < -30 ||
          k.y > window.innerHeight + 30
        ) {
          k.active = false;
          kunaiRef.current.style.display = "none";
        }
      }

      sim.blinkTimer -= dt;
      if (sim.blinkTimer <= 0) {
        sim.isBlinking = !sim.isBlinking;
        sim.blinkTimer = sim.isBlinking ? 0.13 : 2.2 + Math.random() * 2.5;
      }

      // 1. Victory / Defeat (true horizontal lying-down on defeat!)
      if (sim.outcome !== "none") {
        if (!sim.isGrounded) {
          sim.vy += 1200 * dt;
          sim.y += sim.vy * dt;
          if (sim.y >= sim.floorY) {
            sim.y = sim.floorY;
            sim.vy = 0;
            sim.isGrounded = true;
          }
        }
        sim.animState = sim.outcome === "stickman-won" ? "victory" : "defeat";
        const targetRot = sim.outcome === "user-won" ? 86 : 0;
        sim.bodyRotation = lerp(sim.bodyRotation, targetRot, 1 - Math.exp(-8 * dt));
      } else if (sim.isDragging) {
        // 2. Dragging / Hanging (hold 0.32s to hang & swing!)
        sim.dragHoldTime += dt;
        if (!sim.isHanging && sim.dragHoldTime > 0.32) {
          sim.isHanging = true;
          sim.animState = "hang";
          setBadge("wheee!", 1.2);
        }
        if (sim.isHanging) {
          const spring = -sim.swingAngle * 24;
          sim.swingVel += spring * dt;
          sim.swingVel *= Math.pow(0.08, dt);
          sim.swingAngle = clamp(sim.swingAngle + sim.swingVel * dt * 8, -34, 34);
        } else {
          sim.animState = "drag";
        }
        sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-10 * dt));
      } else if (!sim.isGrounded) {
        // 3. Airborne physics — wall bounce on throw, then fall straight to floor!
        sim.vy += 1280 * dt;
        sim.x += sim.vx * dt;
        sim.y += sim.vy * dt;
        sim.vx *= Math.pow(0.75, dt);

        if (sim.isThrown) {
          sim.bodyRotation += sim.angVel * dt;
          sim.angVel *= Math.pow(0.72, dt);

          // Strike left or right wall, bounce inward & fall down!
          if (sim.x <= 12) {
            sim.x = 12;
            sim.vx = Math.abs(sim.vx) * 0.42;
            sim.angVel = -sim.angVel * 0.5;
            showSpark(18, sim.y + 40);
            setBadge("bonk!", 0.7);
          } else if (sim.x >= window.innerWidth - 92) {
            sim.x = window.innerWidth - 92;
            sim.vx = -Math.abs(sim.vx) * 0.42;
            sim.angVel = -sim.angVel * 0.5;
            showSpark(window.innerWidth - 18, sim.y + 40);
            setBadge("bonk!", 0.7);
          }

          // Pass right through cards, only rotating/breaking letters strictly within stickman's collision radius!
          onSlashAtRef.current?.(
            sim.x + 40,
            sim.y + 44,
            48,
            sim.vx >= 0 ? 1 : -1
          );
        } else {
          sim.x = clamp(sim.x, 12, window.innerWidth - 92);
          sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-10 * dt));
        }

        const targetFloor =
          !sim.isThrown && sim.targetY !== null
            ? sim.targetY - FEET_OFFSET
            : sim.floorY;

        if (sim.vy > 0 && sim.y >= targetFloor) {
          sim.y = targetFloor;
          const wasThrown = sim.isThrown;
          const sitOnLand = sim.pendingSitOnLand;
          const impact = sim.vy;
          sim.vy = 0;
          sim.vx = 0;
          sim.angVel = 0;
          sim.bodyRotation = 0;
          sim.isGrounded = true;
          sim.isThrown = false;
          sim.pendingSitOnLand = false;
          sim.targetY = null;

          if (wasThrown) {
            onThrowChangeRef.current?.(false);
            sim.animState = "lie";
            sim.bodyRotation = 86;
            sim.y = sim.floorY + 18;
            sim.stateTimer = 0.72;
            setBadge("oof!", 0.8);
          } else if (sitOnLand) {
            sim.animState = "sit";
            sim.stateTimer = 2.6;
          } else if (impact > 240) {
            sim.animState = "land";
            sim.stateTimer = 0.22;
          } else {
            sim.animState = hasSwordRef.current ? "fight" : "idle";
          }
        } else {
          sim.animState = sim.isThrown
            ? "throw"
            : sim.vy < -20
            ? sim.pendingSitOnLand || sim.targetY !== null
              ? "climb"
              : "jump"
            : "fall";
        }
      } else if (hasSwordRef.current) {
        // 4. Mobile Sword Combat + Blocking + Distance Kunai Throwing!
        sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-12 * dt));
        sim.kunaiCooldown = Math.max(0, sim.kunaiCooldown - dt);

        if (sim.animState === "drawSword") {
          sim.stateTimer -= dt;
          if (sim.stateTimer <= 0) sim.animState = "fight";
        } else {
          sim.animState = "fight";
          const dx = sim.cursorX - 40 - sim.x;
          const dy = sim.cursorY - 45 - sim.y;
          const dist = Math.hypot(dx, dy);
          sim.facing = dx >= 0 ? 1 : -1;

          if (dist > 82 && sim.fightSubPhase !== "recoil" && !lowEnd) {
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
              onSlashAtRef.current?.(hitX, hitY, 92, sim.facing);

              if (Math.hypot(sim.cursorX - hitX, sim.cursorY - hitY) < 76) {
                sim.playerHp = Math.max(0, sim.playerHp - 1);
                onHpChangeRef.current?.(sim.stickmanHp, sim.playerHp);
                onScreenShakeRef.current?.();
                if (sim.playerHp <= 0) {
                  sim.outcome = "stickman-won";
                  sim.animState = "victory";
                  rigRef.current?.setCombatPassthrough(false);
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
            } else if (
              dist > 165 &&
              sim.kunaiCooldown <= 0 &&
              !sim.kunai.active &&
              kunaiRef.current
            ) {
              // Throw a kunai from distance!
              sim.fightSubPhase = "throwKunai";
              sim.fightTimer = 0.26;
              sim.kunaiCooldown = 2.1;
              const startX = sim.x + 40 + sim.facing * 14;
              const startY = sim.y + 34;
              const angleRad = Math.atan2(
                sim.cursorY - startY,
                sim.cursorX - startX
              );
              const speed = 560;
              sim.kunai = {
                active: true,
                x: startX,
                y: startY,
                vx: Math.cos(angleRad) * speed,
                vy: Math.sin(angleRad) * speed,
                angle: (angleRad * 180) / Math.PI,
              };
              kunaiRef.current.style.display = "block";
              setBadge("kunai!", 0.6);
            } else if (dist < 95 && sim.cursorSpeed > 20) {
              if (Math.random() < 0.52) {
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
        // 5. Grounded Free Movement & Autonomous Personality
        if (sim.animState === "lie") {
          sim.bodyRotation = lerp(sim.bodyRotation, 86, 1 - Math.exp(-12 * dt));
          sim.y = lerp(sim.y, sim.floorY + 18, 1 - Math.exp(-12 * dt));
        } else if (sim.animState === "standUp") {
          sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-9 * dt));
          sim.y = lerp(sim.y, sim.floorY, 1 - Math.exp(-9 * dt));
        } else {
          sim.bodyRotation = lerp(sim.bodyRotation, 0, 1 - Math.exp(-12 * dt));
        }

        const boardTarget = sim.chalkTitle ? 1 : 0;
        sim.boardLift = lerp(sim.boardLift, boardTarget, 1 - Math.exp(-10 * dt));

        if (sim.chalkTitle) {
          sim.animState = "chalkboard";
          sim.facing = 1;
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
          if (sim.animState === "moonwalk") {
            sim.x = clamp(
              sim.x - sim.facing * 52 * dt,
              16,
              window.innerWidth - 96
            );
          }
          sim.stateTimer -= dt;
          if (sim.stateTimer <= 0) {
            if (sim.animState === "write") {
              onWritingChangeRef.current?.(false);
            }
            if (sim.animState === "lie") {
              sim.animState = "standUp";
              sim.stateTimer = 0.45;
            } else if (sim.animState === "standUp") {
              sim.y = sim.floorY;
              sim.bodyRotation = 0;
              sim.animState = "idle";
            } else if (sim.y < sim.floorY - 8) {
              // Drop gently back down after sitting/climbing on a heading
              sim.isGrounded = false;
              sim.vy = -120;
              sim.targetY = null;
            } else {
              sim.animState = "idle";
            }
          }
        } else if (sim.targetX !== null) {
          const dx = sim.targetX - sim.x;
          if (Math.abs(dx) <= 10) {
            sim.targetX = null;
            if (sim.targetMode === "interact") {
              sim.animState = "interact";
              sim.stateTimer = 0.5;
            } else if (sim.targetMode === "sitWord" && sim.targetY === null) {
              // Side-wall sit: always ensure grounded on floorY (never mid-air!)
              sim.y = sim.floorY;
              sim.isGrounded = true;
              sim.facing = sim.x < window.innerWidth * 0.5 ? 1 : -1;
              sim.animState = "sit";
              sim.stateTimer = 3.2;
            } else if (
              (sim.targetMode === "sitWord" || sim.targetMode === "climb") &&
              sim.targetY !== null
            ) {
              // Actually climb/jump UP toward the word/card instead of teleporting!
              const destY = sim.targetY - FEET_OFFSET;
              const rise = Math.max(40, sim.y - destY);
              sim.vy = -clamp(Math.sqrt(2 * 1280 * rise) + 40, 320, 720);
              sim.isGrounded = false;
              sim.pendingSitOnLand = sim.targetMode === "sitWord";
              sim.animState = "climb";
            } else {
              sim.animState = "idle";
            }
            sim.targetMode = "none";
            sim.sprintDistance = 0;
          } else {
            const run =
              sim.targetMode === "interact" ||
              (sim.targetMode === "cursor" && Math.abs(dx) > 200);
            const speed = run && !lowEnd ? 210 : 96;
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
        } else if (!lowEnd) {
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
                sim.aiNextSwitch = 1.8 + Math.random() * 1.8;
              } else if (choice === "walk") {
                sim.targetX = clamp(
                  36 + Math.random() * (window.innerWidth - 120),
                  16,
                  window.innerWidth - 96
                );
                sim.targetMode = "roam";
                sim.aiNextSwitch = 2.6 + Math.random() * 1.8;
              } else if (choice === "sit") {
                // 65% chance: sit against left or right side wall like reference photo!
                if (Math.random() < 0.65) {
                  sim.targetX =
                    Math.random() < 0.5 ? 18 : window.innerWidth - 98;
                  sim.targetY = null;
                  sim.targetMode = "sitWord";
                } else {
                  const platforms = getClimbablePlatforms();
                  if (platforms.length > 0) {
                    const p =
                      platforms[Math.floor(Math.random() * platforms.length)];
                    sim.targetX = clamp(
                      p.left + Math.random() * Math.max(20, p.right - p.left),
                      16,
                      window.innerWidth - 96
                    );
                    sim.targetY = p.y;
                    sim.targetMode = "sitWord";
                  } else {
                    sim.y = sim.floorY;
                    sim.animState = "sit";
                    sim.stateTimer = 2.6;
                  }
                }
                sim.aiNextSwitch = 3.4;
              } else if (choice === "stretch") {
                sim.animState = "stretch";
                sim.stateTimer = 2.0;
                setBadge("*stretch*", 1.2);
                sim.aiNextSwitch = 2.8;
              } else if (choice === "dance") {
                sim.animState = "dance";
                sim.stateTimer = 2.8;
                setBadge("vibing!", 1.2);
                sim.aiNextSwitch = 3.4;
              } else if (choice === "pushup") {
                sim.animState = "pushup";
                sim.stateTimer = 2.8;
                setBadge("1.. 2.. 3!", 1.2);
                sim.aiNextSwitch = 3.4;
              } else if (choice === "jumpingJack") {
                sim.animState = "jumpingJack";
                sim.stateTimer = 2.4;
                sim.aiNextSwitch = 3.0;
              } else if (choice === "moonwalk") {
                sim.animState = "moonwalk";
                sim.stateTimer = 2.4;
                setBadge("moonwalk!", 1.2);
                sim.aiNextSwitch = 3.0;
              } else if (choice === "spin") {
                sim.animState = "spin";
                sim.stateTimer = 1.6;
                sim.aiNextSwitch = 2.4;
              } else if (choice === "yawn") {
                sim.animState = "yawn";
                sim.stateTimer = 2.0;
                setBadge("*yawn*", 1.2);
                sim.aiNextSwitch = 2.8;
              } else if (choice === "salute") {
                sim.animState = "salute";
                sim.stateTimer = 1.6;
                setBadge("o7", 1.1);
                sim.aiNextSwitch = 2.4;
              } else if (choice === "peek") {
                sim.animState = "peek";
                sim.stateTimer = 2.0;
                sim.aiNextSwitch = 2.8;
              } else if (choice === "look") {
                sim.animState = "look";
                sim.stateTimer = 1.8;
                sim.aiNextSwitch = 2.4;
              } else if (choice === "wave") {
                sim.animState = "wave";
                sim.stateTimer = 1.6;
                setBadge("hey!", 1.1);
                sim.aiNextSwitch = 2.4;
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
                  sim.targetY = p.y;
                  sim.targetMode = "climb";
                  setBadge("climbing!", 1.0);
                } else {
                  sim.animState = "idle";
                }
                sim.aiNextSwitch = 3.2;
              } else if (choice === "jump") {
                sim.vy = -360;
                sim.vx = (Math.random() < 0.5 ? -1 : 1) * 110;
                sim.isGrounded = false;
                sim.animState = "jump";
                sim.aiNextSwitch = 2.4;
              } else {
                sim.targetX = clamp(
                  sim.cursorX - 40,
                  16,
                  window.innerWidth - 96
                );
                sim.targetMode = "cursor";
                sim.aiNextSwitch = 3.0;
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
      const blend = 1 - Math.exp(-12.5 * dt);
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
      window.removeEventListener("resize", updateFloor);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("click", handleDocClick);
      document.removeEventListener("dblclick", handleDblClick);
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

      {/* Hand-drawn Kunai projectile */}
      <svg
        ref={kunaiRef}
        viewBox="0 0 28 14"
        style={{ display: "none" }}
        className="pointer-events-none fixed top-0 left-0 z-50 h-4 w-7"
        fill="none"
      >
        <circle cx="4" cy="7" r="2.2" stroke="#25221F" strokeWidth="1.5" />
        <line x1="6" y1="7" x2="13" y2="7" stroke="#25221F" strokeWidth="1.8" />
        <polygon
          points="13,3 26,7 13,11"
          fill="#F3EFE6"
          stroke="#25221F"
          strokeWidth="1.5"
        />
      </svg>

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
