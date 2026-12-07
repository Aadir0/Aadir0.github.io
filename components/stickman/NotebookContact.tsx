"use client";

import React from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { CONTACT_CONFIG, SOCIAL_LINKS } from "@/data/socialLinks";

interface NotebookContactProps {
  onReachContact?: () => void;
}

export function NotebookContact({ onReachContact }: NotebookContactProps) {
  return (
    <section
      id="notebook-contact"
      onMouseEnter={onReachContact}
      className="space-y-6 py-4"
    >
      <div className="space-y-2">
        <span className="font-hand-body text-sm tracking-wide text-[#777168]">
          # 05 — say hello
        </span>
        <h2
          data-climbable="true"
          data-destructible="true"
          className="font-hand-heading text-4xl font-bold text-[#25221F] sm:text-5xl"
        >
          Let&apos;s make something fun.
        </h2>
        <p
          data-destructible="true"
          className="max-w-xl font-hand-body text-lg text-[#777168] sm:text-xl"
        >
          Find my repositories, playable builds, and profiles below. Always
          happy to collaborate on games and creative experiments!
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CONTACT_CONFIG.emailAddress && (
          <a
            href={`mailto:${CONTACT_CONFIG.emailAddress}`}
            className="group flex items-center justify-between rounded-sm border border-[#25221F]/30 bg-[#FAF6EE] px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-[#D97736]"
          >
            <div>
              <div className="font-hand-heading text-2xl font-bold text-[#25221F]">
                Email
              </div>
              <div className="font-hand-body text-sm text-[#777168]">
                {CONTACT_CONFIG.emailAddress}
              </div>
            </div>
            <Mail className="h-4 w-4 text-[#777168] group-hover:text-[#D97736]" />
          </a>
        )}

        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.id}
            data-destructible-card="true"
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between rounded-sm border border-[#25221F]/30 bg-[#FAF6EE] px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-[#D97736]"
          >
            <div>
              <div className="font-hand-heading text-2xl font-bold text-[#25221F]">
                {link.label}
              </div>
              <div className="font-hand-body text-sm text-[#777168]">
                {link.handle} — {link.description}
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#777168] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D97736]" />
          </a>
        ))}
      </div>
    </section>
  );
}
