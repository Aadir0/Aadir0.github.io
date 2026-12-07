"use client";

import Link from "next/link";
import { StickmanController } from "@/components/stickman/StickmanController";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full ruled-paper-bg flex flex-col items-center justify-center px-6 font-hand-body text-[#25221F] overflow-hidden relative">
      <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-full w-full">
        <h1 className="font-hand-heading font-bold mb-6">
          <span className="text-8xl md:text-[8rem] lg:text-[10rem] xl:text-[12rem] leading-none tracking-tighter">
            404
          </span>
        </h1>
        <p className="text-[#25221F]/70 mb-12 text-lg md:text-xl max-w-md mx-auto leading-relaxed">
          Looks like you&apos;ve wandered into unloaded chunks.
        </p>

        <div className="relative w-full max-w-lg h-[450px] md:h-[520px]">
          <StickmanController
            hasSword={false}
            externalEvent={null}
          />
        </div>

        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-2 rounded-md border border-[#25221F]/30 bg-white px-6 py-3 text-base font-hand-body text-[#25221F] hover:bg-[#F3EFE6] transition-colors"
        >
          <span>Main Menu</span>
        </Link>
      </div>
    </div>
  );
}