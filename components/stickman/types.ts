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
  | "dance"
  | "pushup"
  | "jumpingJack"
  | "moonwalk"
  | "spin"
  | "yawn"
  | "salute"
  | "panic"
  | "peek"
  | "tired"
  | "sleep";

export type BehaviourPriority =
  | 6
  | 5
  | 4
  | 3
  | 2
  | 1;

export type CombatOutcome = "none" | "stickman-won" | "user-won";

export interface StickmanJointPose {
  x: number;
  y: number;
  facing: 1 | -1;
  bodyRotation: number;
  lean: number;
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
  boardLift: number;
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
