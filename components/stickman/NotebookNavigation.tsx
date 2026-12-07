"use client";

import React from "react";

export type NotebookSectionId =
  | "about"
  | "stack"
  | "projects"
  | "contributions"
  | "contact";

interface NavItem {
  id: NotebookSectionId;
  label: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "about",
    label: "About",
    icon: (
      <svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="9" cy="5.5" r="3" />
        <path d="M3.5 15.5 C4.2 11.8, 13.8 11.8, 14.5 15.5" />
      </svg>
    ),
  },
  {
    id: "stack",
    label: "Stack",
    icon: (
      <svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 5 L2.5 9 L6 13" />
        <path d="M12 5 L15.5 9 L12 13" />
        <path d="M10 4 L8 14" />
      </svg>
    ),
  },
  {
    id: "projects",
    label: "Projects",
    icon: (
      <svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2.5" y="5" width="13" height="8.5" rx="3" />
        <path d="M6 7.8 V10.8 M4.5 9.3 H7.5" />
        <circle cx="11.8" cy="8.6" r="0.7" fill="currentColor" />
        <circle cx="13.4" cy="10" r="0.7" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: "contributions",
    label: "Contributions",
    icon: (
      <svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="12" height="10.5" rx="1.5" />
        <path d="M3 7.5 H15 M6.5 2.5 V5 M11.5 2.5 V5" />
      </svg>
    ),
  },
  {
    id: "contact",
    label: "Contacts",
    icon: (
      <svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2.5" y="4" width="13" height="10" rx="1.5" />
        <path d="M3 5 L9 9.8 L15 5" />
      </svg>
    ),
  },
];

interface NotebookNavigationProps {
  activeSection: NotebookSectionId;
  onNavigate: (
    id: NotebookSectionId,
    e: React.MouseEvent<HTMLButtonElement>
  ) => void;
}

export function NotebookNavigation({
  activeSection,
  onNavigate,
}: NotebookNavigationProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#D8D2C7]/85 bg-[#F3EFE6]/90 backdrop-blur-[2px]">
      <nav
        aria-label="Notebook navigation"
        className="mx-auto flex max-w-4xl items-center gap-1 overflow-x-auto px-4 py-3 pr-16 sm:justify-center sm:gap-5 sm:px-6 sm:pr-6"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => onNavigate(item.id, e)}
              className={`group relative flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 font-hand-body text-lg transition-colors cursor-pointer ${
                isActive
                  ? "text-[#25221F]"
                  : "text-[#777168] hover:text-[#25221F]"
              }`}
            >
              <span
                className={`transition-transform duration-200 group-hover:-translate-y-0.5 ${
                  isActive ? "text-[#D97736]" : ""
                }`}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>

              {/* Hand-drawn pencil underline */}
              <svg
                viewBox="0 0 80 8"
                preserveAspectRatio="none"
                className={`pointer-events-none absolute right-1 -bottom-0.5 left-1 h-2 w-[calc(100%-8px)] transition-opacity duration-200 ${
                  isActive
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-65"
                }`}
                fill="none"
              >
                <path
                  d="M2 5 Q24 2, 42 5 T78 4"
                  stroke="#D97736"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
