export interface FileTreeNode {
  name: string;
  type: "folder" | "file";
  children?: FileTreeNode[];
}

export interface DescriptionSegment {
  text: string;
  highlight?: boolean;
}

export interface ModernProjectEntry {
  id: string;
  title: string;
  branch: "games" | "projects";
  descriptionParts: DescriptionSegment[];
  technologies?: string[];
  githubUrl?: string;
  itchUrl?: string;
  repoSlug?: string;
  fileTree: FileTreeNode[];
}

export const MODERN_GAMES: ModernProjectEntry[] = [
  {
    id: "driftit",
    title: "DriftIT",
    branch: "games",
    descriptionParts: [
      { text: "A multiplayer 2D top-down drift racing game built with " },
      { text: "tire friction and slip physics", highlight: true },
      { text: ", playable with " },
      { text: "two players on a shared controller", highlight: true },
      { text: " as well as solo." },
    ],
    technologies: ["Unity", "C#", "Multiplayer"],
    githubUrl: "https://github.com/Aadir0/DriftIT",
    itchUrl: "https://cholebhature-hehe.itch.io/driftit",
    repoSlug: "DriftIT",
    fileTree: [
      {
        name: "DriftIT",
        type: "folder",
        children: [
          {
            name: "Assets",
            type: "folder",
            children: [
              { name: "Animations", type: "folder" },
              { name: "Audio", type: "folder" },
              { name: "Inputs & Cursors", type: "folder" },
              { name: "Prefabs", type: "folder" },
              { name: "Scenes", type: "folder" },
              { name: "Script", type: "folder" },
              { name: "Shader", type: "folder" },
              { name: "DefaultNetworkPrefabs.asset", type: "file" },
            ],
          },
          { name: ".github", type: "folder" },
          { name: ".gitignore", type: "file" },
        ],
      },
    ],
  },
  {
    id: "time-traveler",
    title: "Time Traveler",
    branch: "games",
    descriptionParts: [
      { text: "A 2D chronological puzzle platformer where players " },
      { text: "record timeline loops", highlight: true },
      { text: " to solve sequential mechanisms, " },
      { text: "checkpoints, traps, and environmental challenges", highlight: true },
      { text: "." },
    ],
    technologies: ["Unity", "C#"],
    githubUrl: "https://github.com/Aadir0/Time-Traveler",
    itchUrl: "https://cholebhature-hehe.itch.io/time-traveler",
    repoSlug: "Time-Traveler",
    fileTree: [
      {
        name: "Time-Traveler",
        type: "folder",
        children: [
          {
            name: "Assets",
            type: "folder",
            children: [
              { name: "Animations", type: "folder" },
              { name: "Audio", type: "folder" },
              { name: "Prefabs", type: "folder" },
              { name: "Scenes", type: "folder" },
              { name: "Scripts", type: "folder" },
              { name: "Sprites", type: "folder" },
              { name: "Tilemap", type: "folder" },
              { name: "InputSystem_Actions.inputactions", type: "file" },
            ],
          },
          {
            name: "Packages",
            type: "folder",
            children: [{ name: "manifest.json", type: "file" }],
          },
          { name: "ProjectSettings", type: "folder" },
        ],
      },
    ],
  },
  {
    id: "the-last-train",
    title: "The Last Train",
    branch: "games",
    descriptionParts: [
      { text: "Fast-paced pixel blade hack-and-slash action atop a " },
      { text: "hurtling midnight train", highlight: true },
      { text: ", focused on " },
      { text: "snappy aerial combat feel", highlight: true },
      { text: " and responsive movement." },
    ],
    technologies: ["Unity", "C#"],
    githubUrl: "https://github.com/Aadir0/The-Last-Train",
    itchUrl: "https://cholebhature-hehe.itch.io/the-last-train",
    repoSlug: "The-Last-Train",
    fileTree: [
      {
        name: "The-Last-Train",
        type: "folder",
        children: [
          {
            name: "Assets",
            type: "folder",
            children: [
              { name: "Animations", type: "folder" },
              { name: "Audio", type: "folder" },
              { name: "Materials", type: "folder" },
              { name: "Prefabs", type: "folder" },
              { name: "Scenes", type: "folder" },
              { name: "Scripts", type: "folder" },
              { name: "Sprite", type: "folder" },
              { name: "InputSystem_Actions.inputactions", type: "file" },
            ],
          },
          {
            name: "Packages",
            type: "folder",
            children: [{ name: "manifest.json", type: "file" }],
          },
          { name: "ProjectSettings", type: "folder" },
        ],
      },
    ],
  },
  {
    id: "nightmare",
    title: "Nightmare",
    branch: "games",
    descriptionParts: [
      { text: "A dark fantasy precision platformer (" },
      { text: "Nightmare — A fairy tale", highlight: true },
      { text: ") featuring atmospheric art, " },
      { text: "environmental hazards and fluid movement", highlight: true },
      { text: "." },
    ],
    technologies: ["Unity", "C#"],
    githubUrl: "https://github.com/Aadir0/Nightmare-A-fairy-tale",
    itchUrl: "https://surana-rishabh.itch.io/nightmare-a-fairy-tale",
    repoSlug: "Nightmare-A-fairy-tale",
    fileTree: [
      {
        name: "Nightmare-A-fairy-tale",
        type: "folder",
        children: [
          {
            name: "Assets",
            type: "folder",
            children: [
              { name: "Animations", type: "folder" },
              { name: "Audio", type: "folder" },
              { name: "Prefab", type: "folder" },
              { name: "Scenes", type: "folder" },
              { name: "Script", type: "folder" },
              { name: "Sprites", type: "folder" },
              { name: "InputSystem_Actions.cs", type: "file" },
              { name: "NarrativeScript.md", type: "file" },
            ],
          },
          { name: "Packages", type: "folder" },
          { name: ".gitignore", type: "file" },
        ],
      },
    ],
  },
  {
    id: "strange-rooms",
    title: "Strange Rooms",
    branch: "games",
    descriptionParts: [
      { text: "An atmospheric puzzle game made for Brackeys Game Jam, exploring " },
      { text: "optical room manipulation", highlight: true },
      { text: " and " },
      { text: "perspective shifts", highlight: true },
      { text: "." },
    ],
    technologies: ["Unity", "C#"],
    githubUrl: "https://github.com/Aadir0/Strange-Rooms",
    itchUrl: "https://cholebhature-hehe.itch.io/strange-rooms",
    repoSlug: "Strange-Rooms",
    fileTree: [
      {
        name: "Strange-Rooms",
        type: "folder",
        children: [
          {
            name: "Assets",
            type: "folder",
            children: [
              { name: "Animations", type: "folder" },
              { name: "Prefabs", type: "folder" },
              { name: "Scenes", type: "folder" },
              { name: "Scripts", type: "folder" },
              { name: "Sprites", type: "folder" },
              { name: "Settings", type: "folder" },
              { name: "DefaultVolumeProfile.asset", type: "file" },
            ],
          },
          {
            name: "Packages",
            type: "folder",
            children: [{ name: "manifest.json", type: "file" }],
          },
          { name: "ProjectSettings", type: "folder" },
          { name: "LICENSE", type: "file" },
        ],
      },
    ],
  },
];

export const MODERN_PROJECTS: ModernProjectEntry[] = [
  {
    id: "snowhush",
    title: "Snowhush",
    branch: "projects",
    descriptionParts: [
      { text: "A cozy desktop weather experience featuring " },
      { text: "snow, autumn leaves, rain, or cherry blossoms", highlight: true },
      { text: " that " },
      { text: "settle on windows and react under your cursor", highlight: true },
      { text: "." },
    ],
    technologies: ["Rust", "Swift", "Desktop"],
    githubUrl: "https://github.com/Aadir0/Snowhush",
    repoSlug: "Snowhush",
    fileTree: [
      {
        name: "Snowhush",
        type: "folder",
        children: [
          {
            name: "core",
            type: "folder",
            children: [
              { name: "src", type: "folder" },
              { name: "Cargo.toml", type: "file" },
            ],
          },
          {
            name: "Sources",
            type: "folder",
            children: [{ name: "Snowhush", type: "folder" }],
          },
          {
            name: "Resources",
            type: "folder",
            children: [
              { name: "AppIcon.icns", type: "file" },
              { name: "Info.plist", type: "file" },
            ],
          },
          { name: "Package.swift", type: "file" },
          { name: "build.sh", type: "file" },
          { name: "README.md", type: "file" },
        ],
      },
    ],
  },
  {
    id: "chase-engine",
    title: "Chase Engine",
    branch: "projects",
    descriptionParts: [
      { text: "A custom " },
      { text: "Java and Gradle game engine", highlight: true },
      { text: " project featuring " },
      { text: "custom shaders, asset pipelines, and level loading", highlight: true },
      { text: "." },
    ],
    technologies: ["Java", "Gradle", "Shaders"],
    githubUrl: "https://github.com/Aadir0/Chase-Engine",
    repoSlug: "Chase-Engine",
    fileTree: [
      {
        name: "Chase-Engine",
        type: "folder",
        children: [
          {
            name: "app",
            type: "folder",
            children: [
              { name: "src", type: "folder" },
              { name: "build.gradle", type: "file" },
            ],
          },
          {
            name: "assets",
            type: "folder",
            children: [
              { name: "fonts", type: "folder" },
              { name: "images", type: "folder" },
              { name: "shaders", type: "folder" },
            ],
          },
          { name: "gradle", type: "folder" },
          { name: "level.txt", type: "file" },
          { name: "settings.gradle", type: "file" },
          { name: "README.md", type: "file" },
        ],
      },
    ],
  },
];

export const ALL_MODERN_PROJECTS: ModernProjectEntry[] = [
  ...MODERN_GAMES,
  ...MODERN_PROJECTS,
];
