"use client";

import React, { useState } from "react";

interface StackTechItem {
  name: string;
  description: string;
  tilt: string;
}

const STACK_ITEMS: StackTechItem[] = [
  {
    name: "C",
    description:
      "A powerful programming language that helped me understand memory, pointers, data structures and low-level programming.",
    tilt: "-rotate-2",
  },
  {
    name: "Blender",
    description:
      "My playground for 3D modelling, animation and creating assets for games.",
    tilt: "rotate-1",
  },
  {
    name: "Aseprite",
    description:
      "My go-to tool for pixel art, sprite creation and frame-by-frame 2D animations.",
    tilt: "-rotate-1",
  },
  {
    name: "Unity",
    description:
      "My primary game engine for building interactive 2D and 3D experiences using C#.",
    tilt: "rotate-2",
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
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const handleSelect = (
    item: StackTechItem,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSelectedName(item.name);
    onInspectTech?.(item.name, item.description, rect.left + rect.width * 0.5);
  };

  const handleLeaveSection = () => {
    setSelectedName(null);
    onClearTech?.();
  };

  return (
    <section
      id="notebook-stack"
      onMouseLeave={handleLeaveSection}
      className="scroll-mt-20 space-y-8 border-t border-dashed border-[#D8D2C7] py-10 sm:py-14"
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
          Tools &amp; Languages
        </h2>
        <p className="font-hand-body text-lg text-[#777168]">
          Hover or tap any note — the stickman will raise his blackboard to
          explain it.
        </p>
      </div>

      <div className="flex flex-wrap gap-5 pt-2">
        {STACK_ITEMS.map((item) => {
          const isActive = selectedName === item.name;
          return (
            <button
              key={item.name}
              type="button"
              onMouseEnter={(e) => handleSelect(item, e)}
              onClick={(e) => handleSelect(item, e)}
              className={`group relative inline-flex min-w-[120px] flex-col items-start rounded-sm border bg-[#FAF6EE] px-5 py-3 text-left transition-all duration-200 hover:-translate-y-1 hover:rotate-0 cursor-pointer ${
                isActive
                  ? "border-[#D97736] ring-1 ring-[#D97736]/30"
                  : "border-[#25221F]/35 hover:border-[#D97736]"
              } ${item.tilt}`}
            >
              <span className="pointer-events-none absolute -top-1.5 left-1/2 h-2.5 w-8 -translate-x-1/2 rotate-1 bg-[#E5DEC9]/90" />
              <span className="font-hand-heading text-3xl font-bold leading-none text-[#25221F]">
                {item.name}
              </span>
              <span className="mt-1 font-hand-body text-xs text-[#777168]">
                inspect note
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
