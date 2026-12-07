export type StickmanAnimState =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "fall"
  | "lie"
  | "standUp"
  | "land"
  | "climb"
  | "sit"
  | "look"
  | "drag"
  | "hang"
  | "throw"
  | "drawSword"
  | "fight"
  | "block"
  | "dodge"
  | "victory"
  | "defeat"
  | "interact"
  | "write"
  | "chalkboard"
  | "wave"
  | "stretch"
  | "tired"
  | "sleep";

export type BehaviourPriority =
  | 6 // Victory / Defeat
  | 5 // Sword Combat
  | 4 // Dragging / Hanging / Throwing
  | 3 // Stack Blackboard / Blue Pen Annotation / Nav Click
  | 2 // Scroll-triggered ruled-line jumping
  | 1; // Autonomous behaviour

export type CombatOutcome = "none" | "stickman-won" | "user-won";

export interface StickmanJointPose {
  x: number;
  y: number;
  facing: 1 | -1;
  bodyRotation: number; // full-body rotation (throw spin, defeat fall)
  lean: number; // torso tilt in degrees
  scaleX: number;
  scaleY: number;
  headTilt: number;
  eyeOffsetX: number;
  eyeOffsetY: number;
  blink: boolean;
  lUpperArm: number;
  lLowerArm: number;
  rUpperArm: number;
  rLowerArm: number;
  lUpperLeg: number;
  lLowerLeg: number;
  rUpperLeg: number;
  rLowerLeg: number;
  swordAngle: number;
  showSword: boolean;
  showPen: boolean;
  penAngle: number;
  showChalkboard: boolean;
  boardLift: number; // 0..1 smooth lift progress
  swingArc: boolean;
}

export interface AnnotationPayload {
  id: string;
  text: string;
  rect: { left: number; right: number; top: number; bottom: number };
}

export interface StickmanExternalEvent {
  type:
    | "nav-click"
    | "inspect-tech"
    | "clear-tech"
    | "annotate-item"
    | "clear-annotate"
    | "inspect-project"
    | "open-details"
    | "inspect-contrib"
    | "wave-goodbye"
    | "clear-inspect";
  targetX?: number;
  targetY?: number;
  label?: string;
  description?: string;
  annotation?: AnnotationPayload;
}
