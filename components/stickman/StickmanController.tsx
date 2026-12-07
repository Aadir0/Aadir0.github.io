"use client";

import React, { useEffect, useRef, useState } from "react";
import { StickmanCharacter, type StickmanRigHandle } from "./StickmanCharacter";
import type {
  StickmanAnimState,
  StickmanExternalEvent,
  StickmanJointPose,
} from "./types";

interface ImpactSpark {
  id: number;
  x: number;
  y: number;
}

interface StickmanControllerProps {
  hasSword: boolean;
  externalEvent: StickmanExternalEvent | null;
  onExitCombat?: () => void;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.min(1, Math.max(0, t));
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function computeTargetPose(
  state: StickmanAnimState,
  t: number,
  velX: number,
  velY: number,
  swingAngle: number,
  fightPhase: "stance" | "swing" | "dodge" | "block"
): Omit<
  StickmanJointPose,
  "x" | "y" | "facing" | "eyeOffsetX" | "eyeOffsetY" | "blink"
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
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "jump":
      return {
        lean: 6,
        scaleX: 0.92,
        scaleY: 1.09,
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
        showChalkboard: false,
        swingArc: false,
      };
    case "fall": {
      const flail = Math.sin(t * 16) * 18;
      return {
        lean: clamp(velX * 0.05, -12, 12),
        scaleX: 0.95,
        scaleY: 1.06,
        headTilt: 8,
        lUpperArm: -140 + flail,
        lLowerArm: -15,
        rUpperArm: -140 - flail,
        rLowerArm: -15,
        lUpperLeg: -18 + flail * 0.6,
        lLowerLeg: 22,
        rUpperLeg: 18 - flail * 0.6,
        rLowerLeg: 30,
        swordAngle: 0,
        showSword: false,
        showChalkboard: false,
        swingArc: false,
      };
    }
    case "land":
      return {
        lean: 8,
        scaleX: 1.15,
        scaleY: 0.84,
        headTilt: 8,
        lUpperArm: 28,
        lLowerArm: -22,
        rUpperArm: -24,
        rLowerArm: -22,
        lUpperLeg: -28,
        lLowerLeg: 48,
        rUpperLeg: 24,
        rLowerLeg: 42,
        swordAngle: 0,
        showSword: false,
        showChalkboard: false,
        swingArc: false,
      };
    case "drag": {
      const kick = Math.sin(t * 12) * 16;
      const sway = clamp(-velX * 0.08, -24, 24);
      return {
        lean: sway,
        scaleX: 0.96,
        scaleY: 1.04,
        headTilt: -sway * 0.4,
        lUpperArm: -155 + sway * 0.5,
        lLowerArm: -10,
        rUpperArm: -155 + sway * 0.5,
        rLowerArm: -10,
        lUpperLeg: -12 + kick + sway * 0.4,
        lLowerLeg: 20,
        rUpperLeg: 12 - kick + sway * 0.4,
        rLowerLeg: 24,
        swordAngle: 0,
        showSword: false,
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
        showChalkboard: false,
        swingArc: false,
      };
    case "throw": {
      const phase = (t * 4) % 1;
      const arm = phase < 0.4 ? -140 : 45;
      return {
        lean: phase < 0.4 ? -12 : 16,
        scaleX: 1,
        scaleY: 1,
        headTilt: 4,
        lUpperArm: 22,
        lLowerArm: -20,
        rUpperArm: arm,
        rLowerArm: -10,
        lUpperLeg: -16,
        lLowerLeg: 14,
        rUpperLeg: 18,
        rLowerLeg: 10,
        swordAngle: 0,
        showSword: false,
        showChalkboard: false,
        swingArc: false,
      };
    }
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
        showChalkboard: false,
        swingArc: false,
      };
    case "fight": {
      const bob = Math.sin(t * 6) * 4;
      if (fightPhase === "swing") {
        return {
          lean: 16,
          scaleX: 1.04,
          scaleY: 0.96,
          headTilt: -5,
          lUpperArm: 34,
          lLowerArm: -25,
          rUpperArm: -55,
          rLowerArm: -10,
          lUpperLeg: -22,
          lLowerLeg: 18,
          rUpperLeg: 24,
          rLowerLeg: 14,
          swordAngle: 48,
          showSword: true,
          showChalkboard: false,
          swingArc: true,
        };
      }
      if (fightPhase === "block") {
        return {
          lean: -10,
          scaleX: 1.02,
          scaleY: 0.95,
          headTilt: 4,
          lUpperArm: -50,
          lLowerArm: -55,
          rUpperArm: -95,
          rLowerArm: -35,
          lUpperLeg: -20,
          lLowerLeg: 22,
          rUpperLeg: 20,
          rLowerLeg: 20,
          swordAngle: -20,
          showSword: true,
          showChalkboard: false,
          swingArc: false,
        };
      }
      if (fightPhase === "dodge") {
        return {
          lean: -18,
          scaleX: 0.95,
          scaleY: 1.04,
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
          showChalkboard: false,
          swingArc: false,
        };
      }
      return {
        lean: 8 + bob * 0.4,
        scaleX: 1,
        scaleY: 0.98 + bob * 0.005,
        headTilt: -3,
        lUpperArm: 28,
        lLowerArm: -35,
        rUpperArm: -75 + bob * 2,
        rLowerArm: -30,
        lUpperLeg: -18,
        lLowerLeg: 16,
        rUpperLeg: 18,
        rLowerLeg: 14,
        swordAngle: 12,
        showSword: true,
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
        showChalkboard: false,
        swingArc: false,
      };
    }
  }
}

export function StickmanController({
  hasSword,
  externalEvent,
  onExitCombat,
}: StickmanControllerProps) {
  const rigRef = useRef<StickmanRigHandle>(null);
  const [sparks, setSparks] = useState<ImpactSpark[]>([]);

  const simRef = useRef({
    x: 120,
    y: 300,
    vx: 0,
    vy: 0,
    facing: 1 as 1 | -1,
    animState: "idle" as StickmanAnimState,
    stateTimer: 0,
    aiNextSwitch: 2.5,
    targetX: null as number | null,
    targetY: null as number | null,
    targetMode: "none" as "none" | "roam" | "cursor" | "interact" | "inspect",
    groundY: 400,
    isDragging: false,
    isHanging: false,
    dragHoldTime: 0,
    dragOffsetX: 0,
    dragOffsetY: 0,
    swingAngle: 0,
    swingVel: 0,
    cursorX: 300,
    cursorY: 200,
    lastCursorX: 300,
    cursorSpeed: 0,
    lastActiveTime: 0,
    sprintDistance: 0,
    blinkTimer: 2.4,
    isBlinking: false,
    fightPhase: "stance" as "stance" | "swing" | "dodge" | "block",
    fightTimer: 0,
    swordDrawn: false,
    chalkboardText: null as string | null,
    badgeTimer: 0,
    pose: {
      x: 120,
      y: 300,
      facing: 1 as 1 | -1,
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
      showChalkboard: false,
      swingArc: false,
    } as StickmanJointPose,
  });

  const hasSwordRef = useRef(hasSword);
  hasSwordRef.current = hasSword;

  const setBadge = (text: string | null, duration = 1.6) => {
    simRef.current.badgeTimer = text ? duration : 0;
    rigRef.current?.setBadge(text);
  };

  const spawnSpark = (x: number, y: number) => {
    const id = Date.now() + Math.random();
    setSparks((prev) => [...prev.slice(-4), { id, x, y }]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => s.id !== id));
    }, 320);
  };

  // React to external events (nav clicks, stack hover, project inspect, contact wave)
  useEffect(() => {
    if (!externalEvent) return;
    const sim = simRef.current;
    if (sim.isDragging || sim.isHanging || hasSwordRef.current) return;

    if (externalEvent.type === "nav-click") {
      sim.targetX = clamp(
        (externalEvent.targetX ?? sim.x) - 40,
        16,
        window.innerWidth - 96
      );
      sim.targetY = externalEvent.targetY ?? sim.groundY;
      sim.targetMode = "interact";
      sim.chalkboardText = null;
      rigRef.current?.setChalkboardText(null);
      setBadge("on it!", 1.1);
    } else if (externalEvent.type === "inspect-tech") {
      sim.chalkboardText = externalEvent.label ?? null;
      rigRef.current?.setChalkboardText(sim.chalkboardText);
      if (externalEvent.targetX !== undefined) {
        sim.targetX = clamp(
          externalEvent.targetX - 40,
          16,
          window.innerWidth - 96
        );
        sim.targetMode = "inspect";
      }
      sim.animState = "idle";
    } else if (externalEvent.type === "inspect-project") {
      sim.chalkboardText = null;
      rigRef.current?.setChalkboardText(null);
      if (externalEvent.targetX !== undefined) {
        sim.targetX = clamp(
          externalEvent.targetX - 40,
          16,
          window.innerWidth - 96
        );
        sim.targetMode = "inspect";
      }
    } else if (externalEvent.type === "open-details") {
      sim.vy = -260;
      sim.animState = "jump";
      sim.stateTimer = 0.5;
      setBadge("ooh!", 1.0);
    } else if (externalEvent.type === "inspect-contrib") {
      setBadge(externalEvent.label ?? "nice!", 0.9);
    } else if (externalEvent.type === "wave-goodbye") {
      sim.animState = "wave";
      sim.stateTimer = 2.2;
      setBadge("see ya!", 1.8);
    } else if (externalEvent.type === "clear-inspect") {
      sim.chalkboardText = null;
      rigRef.current?.setChalkboardText(null);
    }
  }, [externalEvent]);

  // React to sword pickup / sheath
  useEffect(() => {
    const sim = simRef.current;
    if (hasSword) {
      sim.swordDrawn = true;
      sim.animState = "drawSword";
      sim.stateTimer = 0.55;
      sim.chalkboardText = null;
      rigRef.current?.setChalkboardText(null);
      setBadge("en garde!", 1.6);
    } else if (sim.swordDrawn) {
      sim.swordDrawn = false;
      sim.animState = "idle";
      setBadge("phew!", 1.2);
    }
  }, [hasSword]);

  // Main animation & physics loop
  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const sim = simRef.current;
    const updateGround = () => {
      sim.groundY = window.innerHeight - 98;
      if (sim.y > sim.groundY && !sim.isDragging && !sim.isHanging) {
        sim.y = sim.groundY;
      }
      sim.x = clamp(sim.x, 12, Math.max(20, window.innerWidth - 92));
    };

    updateGround();
    sim.x = Math.min(window.innerWidth - 110, Math.max(24, window.innerWidth * 0.82));
    sim.y = sim.groundY;
    sim.pose.x = sim.x;
    sim.pose.y = sim.y;
    sim.lastActiveTime = performance.now() / 1000;

    const handleResize = () => updateGround();

    const handlePointerMove = (e: PointerEvent) => {
      const dx = e.clientX - sim.cursorX;
      sim.lastCursorX = sim.cursorX;
      sim.cursorX = e.clientX;
      sim.cursorY = e.clientY;
      sim.cursorSpeed = Math.abs(dx);
      sim.lastActiveTime = performance.now() / 1000;

      if (sim.isDragging) {
        sim.vx = dx * 28;
        if (sim.isHanging) {
          sim.x = clamp(e.clientX - 40, 8, window.innerWidth - 88);
          sim.y = clamp(e.clientY - 12, 8, sim.groundY);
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
            sim.groundY
          );
        }
      }
    };

    const handlePointerUp = () => {
      if (!sim.isDragging) return;
      sim.isDragging = false;
      sim.isHanging = false;
      sim.animState = "fall";
      sim.vy = 40;
      sim.vx = clamp(sim.vx * 0.4, -260, 260);
    };

    // Passive click listener for non-blocking UI reactions
    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-stickman-ignore]")) return;
      const interactive = target.closest("a, button");
      if (!interactive) return;

      sim.lastActiveTime = performance.now() / 1000;
      if (hasSwordRef.current) {
        // Playful swing when clicking during combat
        sim.fightPhase = "swing";
        sim.fightTimer = 0.28;
        return;
      }
      if (sim.isDragging || sim.isHanging) return;

      const rect = interactive.getBoundingClientRect();
      sim.targetX = clamp(
        rect.left + rect.width * 0.5 - 40,
        16,
        window.innerWidth - 96
      );
      sim.targetMode = "interact";
    };

    // Esc exits combat
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && hasSwordRef.current) {
        onExitCombat?.();
      }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    document.addEventListener("click", handleDocClick, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const t = now / 1000;

      // Badge auto-hide
      if (sim.badgeTimer > 0) {
        sim.badgeTimer -= dt;
        if (sim.badgeTimer <= 0) {
          rigRef.current?.setBadge(null);
        }
      }

      // Blinking timer
      sim.blinkTimer -= dt;
      if (sim.blinkTimer <= 0) {
        if (sim.isBlinking) {
          sim.isBlinking = false;
          sim.blinkTimer = 2.2 + Math.random() * 2.6;
        } else {
          sim.isBlinking = true;
          sim.blinkTimer = 0.13;
        }
      }

      // Drag & Hang logic
      if (sim.isDragging) {
        sim.dragHoldTime += dt;
        if (!sim.isHanging && sim.dragHoldTime > 0.55) {
          sim.isHanging = true;
          sim.animState = "hang";
          setBadge("wheee!", 1.2);
        }
        if (sim.isHanging) {
          // Damped pendulum swing
          const spring = -sim.swingAngle * 24;
          sim.swingVel += spring * dt;
          sim.swingVel *= Math.pow(0.08, dt);
          sim.swingAngle = clamp(sim.swingAngle + sim.swingVel * dt * 8, -32, 32);
        } else {
          sim.animState = "drag";
        }
      } else {
        // Gravity & ground physics when airborne
        const onGround = sim.y >= sim.groundY - 0.5 && sim.vy >= 0;
        if (!onGround) {
          sim.vy += 1250 * dt;
          sim.x = clamp(
            sim.x + sim.vx * dt,
            12,
            Math.max(20, window.innerWidth - 92)
          );
          sim.y += sim.vy * dt;
          sim.vx *= Math.pow(0.35, dt);

          if (sim.y >= sim.groundY) {
            sim.y = sim.groundY;
            const impact = sim.vy;
            sim.vy = 0;
            sim.vx = 0;
            if (impact > 280) {
              sim.animState = "land";
              sim.stateTimer = 0.24;
            } else {
              sim.animState = hasSwordRef.current ? "fight" : "idle";
            }
          } else {
            sim.animState = sim.vy < -20 ? "jump" : "fall";
          }
        } else if (hasSwordRef.current) {
          // Cursor Sword Combat AI
          if (sim.animState === "drawSword") {
            sim.stateTimer -= dt;
            if (sim.stateTimer <= 0) {
              sim.animState = "fight";
            }
          } else {
            sim.animState = "fight";
            const dx = sim.cursorX - 40 - sim.x;
            const dy = sim.cursorY - 45 - sim.y;
            const dist = Math.hypot(dx, dy);
            sim.facing = dx >= 0 ? 1 : -1;

            sim.fightTimer -= dt;
            if (sim.fightTimer <= 0) {
              if (dist < 85 && sim.cursorSpeed > 18) {
                // Dodge or block fast cursor swings!
                if (Math.random() < 0.5) {
                  sim.fightPhase = "block";
                  sim.fightTimer = 0.35;
                  spawnSpark(sim.x + 40 + sim.facing * 18, sim.y + 38);
                } else {
                  sim.fightPhase = "dodge";
                  sim.fightTimer = 0.4;
                  sim.vy = -280;
                  sim.vx = -sim.facing * 220;
                }
              } else if (dist < 110) {
                sim.fightPhase = "swing";
                sim.fightTimer = 0.32;
                spawnSpark(sim.x + 40 + sim.facing * 24, sim.y + 42);
              } else {
                sim.fightPhase = "stance";
                sim.fightTimer = 0.2;
              }
            }

            // Follow cursor horizontally during fight
            if (dist > 88 && !reducedMotion) {
              const step = clamp(dx, -1, 1) * 185 * dt;
              sim.x = clamp(sim.x + step, 12, window.innerWidth - 92);
            } else if (dy < -120 && Math.random() < 0.015) {
              sim.vy = -380;
            }
          }
        } else {
          // Normal ground AI & State Machine
          if (sim.stateTimer > 0) {
            sim.stateTimer -= dt;
            if (sim.stateTimer <= 0) {
              if (sim.animState === "land" || sim.animState === "interact" || sim.animState === "wave" || sim.animState === "tired") {
                sim.animState = "idle";
              }
            }
          } else if (sim.targetX !== null) {
            const dx = sim.targetX - sim.x;
            if (Math.abs(dx) <= 10) {
              sim.targetX = null;
              if (sim.targetMode === "interact") {
                sim.animState = "interact";
                sim.stateTimer = 0.55;
              } else {
                sim.animState = "idle";
              }
              sim.targetMode = "none";
              sim.sprintDistance = 0;
            } else {
              const run = Math.abs(dx) > 170 && !reducedMotion;
              const speed = run ? 240 : 105;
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
                  sim.stateTimer = 1.8;
                  setBadge("phew...", 1.5);
                }
              }
            }
          } else if (!reducedMotion) {
            // Autonomous personality behaviors
            const inactiveSeconds = t - sim.lastActiveTime;
            if (inactiveSeconds > 16 && sim.animState !== "sleep") {
              sim.animState = "sleep";
              setBadge("zzz...", 3.0);
            } else if (inactiveSeconds <= 16 && sim.animState === "sleep") {
              sim.animState = "idle";
              setBadge(null);
            }

            if (sim.animState !== "sleep") {
              sim.aiNextSwitch -= dt;
              if (sim.aiNextSwitch <= 0) {
                const roll = Math.random();
                if (roll < 0.38) {
                  sim.animState = "idle";
                  sim.aiNextSwitch = 2.0 + Math.random() * 2.5;
                } else if (roll < 0.68) {
                  // Roam gently within viewport
                  sim.targetX = clamp(
                    40 + Math.random() * (window.innerWidth - 140),
                    16,
                    window.innerWidth - 96
                  );
                  sim.targetMode = "roam";
                  sim.aiNextSwitch = 3.0 + Math.random() * 2.5;
                } else if (roll < 0.80) {
                  sim.animState = "sit";
                  sim.stateTimer = 2.8;
                  sim.aiNextSwitch = 3.5;
                } else if (roll < 0.90) {
                  sim.animState = "wave";
                  sim.stateTimer = 1.6;
                  setBadge("hey!", 1.2);
                  sim.aiNextSwitch = 3.2;
                } else if (roll < 0.96) {
                  sim.vy = -340;
                  sim.animState = "jump";
                  sim.aiNextSwitch = 2.6;
                } else {
                  // Occasionally chase cursor playfully
                  sim.targetX = clamp(
                    sim.cursorX - 40,
                    16,
                    window.innerWidth - 96
                  );
                  sim.targetMode = "cursor";
                  sim.aiNextSwitch = 3.2;
                }
              }
            }
          }

          // Face cursor when idle or inspecting
          if (sim.animState === "idle" || sim.animState === "sit") {
            const dxCursor = sim.cursorX - (sim.x + 40);
            if (Math.abs(dxCursor) > 18) {
              sim.facing = dxCursor >= 0 ? 1 : -1;
            }
          }
        }
      }

      // Compute target pose & smoothly interpolate joints
      const target = computeTargetPose(
        sim.animState,
        t,
        sim.vx,
        sim.vy,
        sim.swingAngle,
        sim.fightPhase
      );
      const blend = 1 - Math.exp(-16 * dt);
      const p = sim.pose;

      p.x = sim.x;
      p.y = sim.y;
      p.facing = sim.facing;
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
      p.showChalkboard = Boolean(sim.chalkboardText) && !target.showSword;
      p.swingArc = target.swingArc;
      p.blink = sim.animState === "sleep" || sim.isBlinking;

      // Eye tracking toward cursor
      const ex = clamp(((sim.cursorX - (sim.x + 40)) * sim.facing) / 140, -1.8, 1.8);
      const ey = clamp((sim.cursorY - (sim.y + 22)) / 180, -1.3, 1.3);
      p.eyeOffsetX = lerp(p.eyeOffsetX, ex, blend);
      p.eyeOffsetY = lerp(p.eyeOffsetY, ey, blend);

      rigRef.current?.applyPose(p);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.removeEventListener("click", handleDocClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onExitCombat]);

  const handleStickmanPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const sim = simRef.current;
    sim.isDragging = true;
    sim.isHanging = false;
    sim.dragHoldTime = 0;
    sim.dragOffsetX = e.clientX - sim.x;
    sim.dragOffsetY = e.clientY - sim.y;
    sim.targetX = null;
    sim.vy = 0;
    sim.lastActiveTime = performance.now() / 1000;
    setBadge("hey!", 0.9);
  };

  return (
    <>
      <StickmanCharacter
        ref={rigRef}
        onPointerDown={handleStickmanPointerDown}
      />

      {/* Hand-drawn combat impact sparks */}
      {sparks.map((s) => (
        <svg
          key={s.id}
          viewBox="0 0 36 36"
          className="pointer-events-none fixed z-50 h-9 w-9 animate-ping"
          style={{ left: s.x - 18, top: s.y - 18 }}
          fill="none"
        >
          <path
            d="M18 3 L20 12 L30 8 L23 16 L33 20 L22 22 L27 31 L18 24 L11 32 L14 22 L4 19 L14 15 L8 7 L16 12 Z"
            stroke="#D97736"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </>
  );
}
