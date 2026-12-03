# Portfolio — Aaditya Raj Singh

[![Live Site](https://img.shields.io/badge/Live-cholebhature.me-white?style=flat-square)](https://cholebhature.me)
[![GitHub](https://img.shields.io/badge/GitHub-Aadir0-181717?style=flat-square&logo=github)](https://github.com/Aadir0)
[![Itch.io](https://img.shields.io/badge/Itch.io-cholebhature--hehe-FA5C5C?style=flat-square&logo=itchdotio)](https://cholebhature-hehe.itch.io/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-aadityaraj--singh-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/aadityaraj-singh/)

Minimalist developer portfolio for **Aaditya Raj Singh** — Computer Science student and indie game developer building worlds, gameplay systems, and tools in **Unity** and **C#**.

Built with **Next.js 16 (App Router, Static Export)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Motion**, hosted on **GitHub Pages** at [cholebhature.me](https://cholebhature.me).

---

## Features

- **Circular Navigation Wheel & Sling Control**:
  - Desktop left-side vertical `OptionWheel` paired with a vertical `SlingButton` drag/scroll control and mouse-wheel navigation.
  - Mobile top-mounted inverted-arc `OptionWheel` for thumb/swipe section switching.
- **TechText Canvas & Warp Particles**:
  - Interactive `TechTextCanvas` blueprint/assemble animation for the `"Hello there..."` hero heading.
  - Lightweight 2D canvas `ParticlesBackground` warp starfield with pointer parallax and `prefers-reduced-motion` support.
- **Dynamic GitHub Projects & Staggered File Structure Sidebar**:
  - Automatically fetches public repositories for [`Aadir0`](https://github.com/Aadir0) via the GitHub REST API with graceful static fallback (`data/modernProjects.ts`).
  - Interactive `BranchedMenu` directory and slide-over `FileStructureSidebar` that fetches repository trees via the GitHub Git Trees API while locking background wheel scrolling.
- **Contributions & Contact**:
  - Live GitHub and LeetCode activity overview (`ContributionsSection`), plus links to GitHub, LinkedIn, Itch.io, LeetCode, and email.

---

## Tech Stack

- **Framework**: Next.js 16 (`output: "export"`), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, `motion`, `lucide-react`
- **Typography**: `Outfit`, `Plus Jakarta Sans`, `JetBrains Mono` (via `next/font/google`)

---

## Development

```bash
npm install
npm run dev
```

### Typecheck & Static Build

```bash
npm run typecheck
npm run build
```

The static export is generated in `out/` and deployed automatically to GitHub Pages via `.github/workflows/deploy.yml` on pushes to `main`.

---

## License

MIT License © 2026 Aaditya Raj Singh.
