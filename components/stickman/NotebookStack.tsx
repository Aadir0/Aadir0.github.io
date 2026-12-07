"use client";

import React from "react";

const PROGRAMMING_LANGUAGES = [
  { name: "C#", note: "Unity & gameplay", tilt: "-rotate-2" },
  { name: "C++", note: "systems", tilt: "rotate-1" },
  { name: "C", note: "low-level", tilt: "-rotate-1" },
  { name: "Java", note: "Chase Engine", tilt: "rotate-2" },
  { name: "Go", note: "backend/CLI", tilt: "-rotate-1" },
];

const TOOLS_AND_ENGINES = [
  { name: "Unity", note: "main engine", tilt: "rotate-1" },
  { name: "Git", note: "versioning", tilt: "-rotate-2" },
  { name: "GitHub", note: "open source", tilt: "rotate-2" },
  { name: "Blender", note: "3D & assets", tilt: "-rotate-1" },
  { name: "Linux", note: "environment", tilt: "rotate-1" },
];

interface NotebookStackProps {
  onInspectTech?: (label: string, targetX: number) => void;
  onClearInspect?: () => void;
}

export function NotebookStack({
  onInspectTech,
  onClearInspect,
}: NotebookStackProps) {
  const handleEnter = (
    name: string,
    e: React.MouseEvent<HTMLSpanElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onInspectTech?.(name, rect.left + rect.width * 0.5);
  };

  return (
    <section
      id="notebook-stack"
      className="scroll-mt-20 space-y-8 border-t border-dashed border-[#D8D2C7] py-10 sm:py-14"
    >
      <div className="space-y-1">
        <span className="font-hand-body text-sm tracking-wide text-[#777168]">
          # 02 — stack &amp; tools
        </span>
        <h2 className="font-hand-heading text-4xl font-bold text-[#25221F] sm:text-5xl">
          Notebook Stickers
        </h2>
        <p className="font-hand-body text-lg text-[#777168]">
          Hover a sticker — the stickman will hold it up on his little board.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        {/* Programming Languages */}
        <div className="space-y-4">
          <h3 className="inline-block border-b-2 border-[#D97736]/60 pb-0.5 font-hand-heading text-2xl font-bold text-[#25221F]">
            Programming Languages
          </h3>
          <div className="flex flex-wrap gap-3.5 pt-1">
            {PROGRAMMING_LANGUAGES.map((item) => (
              <span
                key={item.name}
                onMouseEnter={(e) => handleEnter(item.name, e)}
                onMouseLeave={onClearInspect}
                onClick={(e) => handleEnter(item.name, e)}
                className={`group relative inline-flex flex-col rounded-sm border border-[#25221F]/35 bg-[#FAF6EE] px-4 py-2 transition-all duration-200 hover:-translate-y-1 hover:rotate-0 hover:border-[#D97736] cursor-default ${item.tilt}`}
              >
                {/* Tiny masking-tape strip */}
                <span className="pointer-events-none absolute -top-1.5 left-1/2 h-2.5 w-7 -translate-x-1/2 rotate-1 bg-[#E5DEC9]/90" />
                <span className="font-hand-heading text-2xl font-bold leading-none text-[#25221F]">
                  {item.name}
                </span>
                <span className="mt-0.5 font-hand-body text-xs text-[#777168]">
                  {item.note}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Tools and Engines */}
        <div className="space-y-4">
          <h3 className="inline-block border-b-2 border-[#3B6E8C]/60 pb-0.5 font-hand-heading text-2xl font-bold text-[#25221F]">
            Tools and Engines
          </h3>
          <div className="flex flex-wrap gap-3.5 pt-1">
            {TOOLS_AND_ENGINES.map((item) => (
              <span
                key={item.name}
                onMouseEnter={(e) => handleEnter(item.name, e)}
                onMouseLeave={onClearInspect}
                onClick={(e) => handleEnter(item.name, e)}
                className={`group relative inline-flex flex-col rounded-sm border border-[#25221F]/35 bg-[#FAF6EE] px-4 py-2 transition-all duration-200 hover:-translate-y-1 hover:rotate-0 hover:border-[#3B6E8C] cursor-default ${item.tilt}`}
              >
                <span className="pointer-events-none absolute -top-1.5 left-1/2 h-2.5 w-7 -translate-x-1/2 -rotate-1 bg-[#E5DEC9]/90" />
                <span className="font-hand-heading text-2xl font-bold leading-none text-[#25221F]">
                  {item.name}
                </span>
                <span className="mt-0.5 font-hand-body text-xs text-[#777168]">
                  {item.note}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
