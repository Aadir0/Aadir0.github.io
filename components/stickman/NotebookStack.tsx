"use client";

import React, { useState } from "react";

interface StackTechItem {
  name: string;
  description: string;
  tilt: string;
}

const LANGUAGES: StackTechItem[] = [
  {
    name: "C",
    description:
      "A powerful programming language that helped me understand memory, pointers, data structures and low-level programming.",
    tilt: "-rotate-2",
  },
  {
    name: "C++",
    description:
      "High-performance systems and gameplay logic with strong control over memory and OOP.",
    tilt: "rotate-1",
  },
  {
    name: "Java",
    description:
      "Used to build Chase Engine from scratch with Gradle, asset pipelines, and custom shaders.",
    tilt: "-rotate-1",
  },
  {
    name: "C#",
    description:
      "My daily language for Unity gameplay systems, physics controllers, and input handling.",
    tilt: "rotate-2",
  },
  {
    name: "Go",
    description:
      "Clean, fast language for tooling, CLI utilities, and lightweight backend experiments.",
    tilt: "-rotate-1",
  },
];

const TOOLS: StackTechItem[] = [
  {
    name: "Unity",
    description:
      "My primary game engine for building interactive 2D and 3D experiences using C#.",
    tilt: "rotate-1",
  },
  {
    name: "Aseprite",
    description:
      "My go-to tool for pixel art, sprite creation and frame-by-frame 2D animations.",
    tilt: "-rotate-2",
  },
  {
    name: "Blender",
    description:
      "My playground for 3D modelling, animation and creating assets for games.",
    tilt: "rotate-2",
  },
  {
    name: "Git",
    description:
      "Version control for branching prototypes, jam builds, and collaborative repositories.",
    tilt: "-rotate-1",
  },
];

interface NotebookStackProps {
  onInspectTech?: (label: string, description: string, targetX: number) => void;
  onClearTech?: () => void;
}

export function NotebookStack({
  onInspectTech,
  onClearTech,
}: NotebookStackProps) {
  const [selectedItem, setSelectedItem] = useState<StackTechItem | null>(null);

  const handleSelect = (
    item: StackTechItem,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSelectedItem(item);
    onInspectTech?.(item.name, item.description, rect.left + rect.width * 0.5);
  };

  const handleLeaveSection = () => {
    setSelectedItem(null);
    onClearTech?.();
  };

  return (
    <section
      id="notebook-stack"
      onMouseLeave={handleLeaveSection}
      className="space-y-6 py-4"
    >
      <div className="space-y-1">
        <span className="font-hand-body text-sm tracking-wide text-[#777168]">
          # 02 — stack
        </span>
        <h2
          data-climbable="true"
          data-destructible="true"
          className="font-hand-heading text-4xl font-bold text-[#25221F] sm:text-5xl"
        >
          Languages &amp; Tools
        </h2>
        <p
          data-destructible="true"
          className="font-hand-body text-base text-[#777168] sm:text-lg"
        >
          Hover or tap any card to read a quick note on how I use it.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
        <div className="space-y-3">
          <h3
            data-destructible="true"
            className="inline-block border-b-2 border-[#D97736]/60 pb-0.5 font-hand-heading text-2xl font-bold text-[#25221F]"
          >
            Languages
          </h3>
          <div className="flex flex-wrap gap-3.5 pt-1">
            {LANGUAGES.map((item) => {
              const isActive = selectedItem?.name === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  data-destructible-card="true"
                  onMouseEnter={(e) => handleSelect(item, e)}
                  onClick={(e) => handleSelect(item, e)}
                  className={`group relative inline-flex min-w-[96px] flex-col items-start rounded-sm border bg-[#FAF6EE] px-4 py-2.5 text-left transition-all duration-200 hover:-translate-y-1 hover:rotate-0 cursor-pointer ${
                    isActive
                      ? "border-[#D97736] ring-1 ring-[#D97736]/30"
                      : "border-[#25221F]/35 hover:border-[#D97736]"
                  } ${item.tilt}`}
                >
                  <span className="pointer-events-none absolute -top-1.5 left-1/2 h-2.5 w-7 -translate-x-1/2 rotate-1 bg-[#E5DEC9]/90" />
                  <span className="font-hand-heading text-2xl font-bold leading-none text-[#25221F]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <h3
            data-destructible="true"
            className="inline-block border-b-2 border-[#2866B2]/60 pb-0.5 font-hand-heading text-2xl font-bold text-[#25221F]"
          >
            Tools
          </h3>
          <div className="flex flex-wrap gap-3.5 pt-1">
            {TOOLS.map((item) => {
              const isActive = selectedItem?.name === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  data-destructible-card="true"
                  onMouseEnter={(e) => handleSelect(item, e)}
                  onClick={(e) => handleSelect(item, e)}
                  className={`group relative inline-flex min-w-[104px] flex-col items-start rounded-sm border bg-[#FAF6EE] px-4 py-2.5 text-left transition-all duration-200 hover:-translate-y-1 hover:rotate-0 cursor-pointer ${
                    isActive
                      ? "border-[#2866B2] ring-1 ring-[#2866B2]/30"
                      : "border-[#25221F]/35 hover:border-[#2866B2]"
                  } ${item.tilt}`}
                >
                  <span className="pointer-events-none absolute -top-1.5 left-1/2 h-2.5 w-7 -translate-x-1/2 -rotate-1 bg-[#E5DEC9]/90" />
                  <span className="font-hand-heading text-2xl font-bold leading-none text-[#25221F]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Clean inline handwritten note (replaces the stickman-covering banner) */}
      <div className="min-h-[56px] border-t border-dashed border-[#D8D2C7] pt-3">
        {selectedItem ? (
          <p
            data-destructible="true"
            className="font-hand-body text-base text-[#2866B2] sm:text-lg"
          >
            <span className="font-bold text-[#25221F]">
              {selectedItem.name}:
            </span>{" "}
            {selectedItem.description}
          </p>
        ) : (
          <p
            data-destructible="true"
            className="font-hand-body text-sm text-[#777168]"
          >
            Select any language or tool above to see notes.
          </p>
        )}
      </div>
    </section>
  );
}
