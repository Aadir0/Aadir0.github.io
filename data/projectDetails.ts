import type { ModernProjectEntry } from "@/data/modernProjects";

export type ProjectSketchKind =
  | "racing"
  | "chronology"
  | "train"
  | "nightmare"
  | "rooms"
  | "engine"
  | "default";

export interface ProjectFullDetails {
  genre: string;
  award?: string;
  sketch: ProjectSketchKind;
  overview: string;
  mechanics: string[];
  contributions: string[];
  technical: string[];
  challenges: string;
  decisions: string;
}

const KNOWN_PROJECT_DETAILS: Record<string, ProjectFullDetails> = {
  driftit: {
    genre: "2D Top-Down Multiplayer Racing",
    sketch: "racing",
    overview:
      "A 2D top-down drift racing game built in Unity & C#, designed around responsive tire grip, counter-steering feel, and shared-controller local multiplayer alongside solo time-trial racing.",
    mechanics: [
      "Velocity-aligned lateral friction and angular drift physics",
      "Shared-controller two-player local multiplayer mode and solo play",
      "Custom track checkpoints, lap timing, and skid/audio feedback",
    ],
    contributions: [
      "Built the 2D car controller, drift slip physics, and input mapping",
      "Implemented shared-controller 2P local multiplayer and network prefabs",
      "Created custom shaders, animations, and track scene flow",
    ],
    technical: [
      "Unity 2D Rigidbody physics with custom lateral velocity damping",
      "Unity Input System supporting split bindings on one controller",
      "Custom Shader graphs and prefabbed track/hazard modules",
    ],
    challenges:
      "Tuning tire traction so drifting feels predictable and rewarding for two players sharing tight screen space without spinning out uncontrollably.",
    decisions:
      "Separated forward acceleration from lateral slip damping in C# instead of relying on default Unity friction materials, making drift recovery snappy.",
  },
  "time-traveler": {
    genre: "2D Chronological Puzzle Platformer",
    award: "1st Place — Just a Hackathon",
    sketch: "chronology",
    overview:
      "Award-winning 2D puzzle platformer where players record timeline loops and cooperate with their own past actions to unlock sequential mechanisms, switches, and traps.",
    mechanics: [
      "Timeline loop recording and deterministic ghost playback",
      "Sequential switches, pressure plates, checkpoints, and trap timing",
      "Tight 2D platforming integrated with temporal rewind states",
    ],
    contributions: [
      "Designed and programmed the timeline recording/playback system in C#",
      "Built puzzle room interactions, trap triggers, and tilemap levels",
      "Coordinated hackathon scope, feel polish, and final playable build",
    ],
    technical: [
      "Frame-sampled transform & action buffer for ghost replay",
      "Unity Input System actions and Tilemap-driven level architecture",
      "State reset manager ensuring deterministic puzzle restarts",
    ],
    challenges:
      "Keeping recorded timeline clones synchronized with interactive doors and traps across rapid resets under hackathon time constraints.",
    decisions:
      "Used lightweight state snapshots and deterministic trigger events rather than full scene reloads so retries feel instant.",
  },
  "the-last-train": {
    genre: "2D Pixel Blade Action Platformer",
    sketch: "train",
    overview:
      "Fast-paced pixel-art hack-and-slash action set atop a speeding midnight train, emphasizing snappy aerial combat, responsive slash arcs, and momentum.",
    mechanics: [
      "Directional blade slashes with crisp hitstop and knockback",
      "Aerial movement, jumping across moving train cars, and enemy encounters",
      "Responsive input buffering and snappy combat animation transitions",
    ],
    contributions: [
      "Implemented player movement, aerial combat controller, and slash hitboxes",
      "Built train-car scene parallax, materials, and enemy prefab behaviors",
      "Tuned game feel, audio cues, and input responsiveness",
    ],
    technical: [
      "Unity C# state-driven character controller with Unity Input System",
      "Sprite animation state machine with attack cancel windows",
      "Modular train car prefabs and audio trigger integration",
    ],
    challenges:
      "Making aerial blade combat feel weighty and accurate while the player navigates moving train-car platforms.",
    decisions:
      "Added generous coyote time, snappy air control, and short hitstop frames on blade impact to accentuate every swing.",
  },
  nightmare: {
    genre: "Dark Fantasy Precision Platformer",
    award: "Best Art Direction — Geek-N-Jam",
    sketch: "nightmare",
    overview:
      "Dark fantasy precision platformer ('Nightmare — A fairy tale') combining atmospheric hand-crafted visuals, environmental hazards, and fluid precision movement.",
    mechanics: [
      "Precision jumping, hazard avoidance, and tight platforming control",
      "Atmospheric lighting, eerie fairytale environments, and narrative beats",
      "Responsive checkpointing for challenging platforming sequences",
    ],
    contributions: [
      "Engineered core platformer physics, hazard colliders, and input handling",
      "Integrated narrative script triggers, sprite animations, and audio",
      "Collaborated on visual mood and jam pacing for Geek-N-Jam",
    ],
    technical: [
      "Custom C# InputSystem_Actions and modular Prefab hazard system",
      "2D sprite layering and atmospheric scene transitions",
      "NarrativeScript-driven story beats embedded in level progression",
    ],
    challenges:
      "Balancing precision difficulty with atmospheric storytelling so players stay immersed without frustration.",
    decisions:
      "Paired forgiving collision edges with immediate respawn checkpoints to keep the dark fairytale tone cohesive.",
  },
  "strange-rooms": {
    genre: "Spatial Perspective Puzzle Game",
    sketch: "rooms",
    overview:
      "Atmospheric puzzle game created for Brackeys Game Jam, exploring optical room manipulation, perspective shifts, and surreal spatial rules.",
    mechanics: [
      "Perspective-based room manipulation and spatial puzzle solving",
      "Atmospheric post-processing and shifting room geometry",
      "Minimalist environmental clues guiding player experimentation",
    ],
    contributions: [
      "Developed room transition logic and perspective puzzle mechanics in Unity",
      "Configured volume profiles, lighting, and jam level progression",
      "Shipped complete Brackeys Game Jam build on itch.io",
    ],
    technical: [
      "Unity URP DefaultVolumeProfile post-processing & scene management",
      "C# trigger volumes and spatial state transitions",
      "Prefabbed puzzle rooms for rapid jam iteration",
    ],
    challenges:
      "Communicating non-Euclidean / perspective room rules clearly without relying on heavy tutorial text.",
    decisions:
      "Used visual framing, subtle camera/lighting cues, and short self-contained rooms so players discover the rule through play.",
  },
  "chase-engine": {
    genre: "Custom Java Game Engine",
    sketch: "engine",
    overview:
      "A custom Java and Gradle game engine built from scratch to explore rendering pipelines, GLSL shaders, asset loading, and text-based level parsing.",
    mechanics: [
      "Custom shader pipeline and sprite/font asset management",
      "Level loading driven by structured level definitions (`level.txt`)",
      "Modular Gradle multi-project setup for engine experimentation",
    ],
    contributions: [
      "Architected the engine loop, asset loaders, and shader integration",
      "Built the level parser, font/image loaders, and Gradle build setup",
      "Documented architecture and engine usage in the repository",
    ],
    technical: [
      "Java + Gradle build pipeline (`app/build.gradle`, `settings.gradle`)",
      "Custom shader files in `assets/shaders` and resource loaders",
      "Data-driven level definitions via `level.txt`",
    ],
    challenges:
      "Designing a clean separation between engine subsystems (rendering, assets, levels) without over-engineering.",
    decisions:
      "Kept level formats human-readable (`level.txt`) and asset directories explicit so iterating on test scenes stays fast.",
  },
};

export function getProjectFullDetails(
  project: ModernProjectEntry
): ProjectFullDetails {
  const known =
    KNOWN_PROJECT_DETAILS[project.id] ??
    (project.repoSlug
      ? KNOWN_PROJECT_DETAILS[project.repoSlug.toLowerCase()]
      : undefined);

  if (known) return known;

  const techLabel = project.technologies?.join(", ") || "Software";
  const summary = project.descriptionParts.map((p) => p.text).join("");

  return {
    genre: project.branch === "games" ? "Indie Game / Prototype" : "Software & Tooling",
    sketch: project.branch === "games" ? "rooms" : "engine",
    overview: summary,
    mechanics: [
      `Built with ${techLabel}`,
      project.branch === "games"
        ? "Interactive gameplay loop and player-focused controls"
        : "Modular codebase hosted publicly on GitHub",
    ],
    contributions: [
      "Designed, implemented, and published the repository on GitHub",
    ],
    technical: [
      `Primary stack: ${techLabel}`,
      "Public source tree inspectable via GitHub",
    ],
    challenges:
      "Iterating on clean architecture and responsive feel from prototype to public release.",
    decisions:
      "Kept the repository lightweight and focused on core mechanics and readability.",
  };
}
