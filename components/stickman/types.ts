export type StickmanAnimState =
  | "idle"
  | "walk"
  | "run"
  | "jump"
  | "fall"
  | "land"
  | "drag"
  | "hang"
  | "throw"
  | "drawSword"
  | "fight"
  | "interact"
  | "sit"
  | "sleep"
  | "wave"
  | "tired";

export interface StickmanJointPose {
  x: number;
  y: number;
  facing: 1 | -1;
  lean: number; // torso tilt in degrees
  scaleX: number;
  scaleY: number;
  headTilt: number;
  eyeOffsetX: number;
  eyeOffsetY: number;
  blink: boolean;
  // Limb angles in degrees relative to natural downward rest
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
  showChalkboard: boolean;
  swingArc: boolean;
}

export interface StickmanExternalEvent {
  type:
    | "nav-click"
    | "inspect-tech"
    | "inspect-project"
    | "open-details"
    | "inspect-contrib"
    | "wave-goodbye"
    | "clear-inspect";
  targetX?: number;
  targetY?: number;
  label?: string;
}
