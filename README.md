# cholebhature — Interactive Stickman Notebook Portfolio

[![Live Site](https://img.shields.io/badge/Live-cholebhature.me-F3EFE6?style=flat-square&labelColor=25221F)](https://cholebhature.me)
[![GitHub](https://img.shields.io/badge/GitHub-Aadir0-181717?style=flat-square&logo=github)](https://github.com/Aadir0)
[![Itch.io](https://img.shields.io/badge/Itch.io-cholebhature--hehe-FA5C5C?style=flat-square&logo=itchdotio)](https://cholebhature-hehe.itch.io/)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-aadityaraj--singh-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/aadityaraj-singh/)

An interactive, hand-drawn ruled-paper portfolio for **Aaditya Raj Singh** — Computer Science student & Indie Game Developer crafting worlds in **Unity** and **C#**.

Built with **Next.js 16 (App Router, Static Export)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Motion**, hosted on **GitHub Pages** at [cholebhature.me](https://cholebhature.me).

---

## Interactive Stickman & Notebook Features

- **35+ Articulated Vector Animations**:
  - `idle`, `walk`, `run`, `jump`, `fall`, `lie`, `standUp`, `land`, `climb`, `sit` (including side-wall sitting), `look`, `drag`, `hang`, `throw`, `drawSword`, `fight`, `block`, `dodge`, `victory`, `defeat`, `interact`, `write`, `wave`, `stretch`, `dance`, `pushup`, `jumpingJack`, `moonwalk`, `spin`, `yawn`, `salute`, `panic`, `peek`, `tired`, and `sleep`.
- **Mouse, Touch & Keyboard Interactions**:
  - **Drag & Hang**: Grab the stickman and hold to make him dangle & swing from your cursor.
  - **Throw & Wall Bounce**: Toss him across the notebook — he bounces off side walls, lands flat, and pushes himself back up.
  - **Double-Click Stickman**: 360° backflip (`woohoo!`).
  - **Double-Click Paper**: Stickman runs over to inspect where you clicked.
  - **Shake Cursor Fast**: Startles him into a panic hop.
  - **Keyboard Controls**: `ArrowLeft` / `ArrowRight` (walk), `Space` (jump), `D` (dance), `P` (push-ups), `J` (jumping jacks), `M` (moonwalk), `W` (salute/wave).
- **Blue Pen Annotations (`#2866B2`)**:
  - Hovering projects or achievements makes the stickman write contextual blue-ink notes directly onto the paper.
- **Hidden Sword Duel & Destructible Notebook**:
  - Find the hidden sword behind the bottom-left crumpled-paper doodle to trigger a 12-HP duel featuring active blocking, distance kunai throws, and random partial letter, card, and contribution-tile destruction.
  - Toggle **Destruction ON/OFF** or click **↺ Reset Notebook** at the top-left to smoothly reassemble everything.
- **Portfolio Sections**:
  - **About**, **Stack** (`C`, `C++`, `Java`, `C#`, `Go` & `Unity`, `Aseprite`, `Blender`, `Git`), **Projects** (horizontal carousel with dynamic GitHub repo fetching & expandable Full Details), **Contributions** (live GitHub & LeetCode heatmaps), and **Contacts**.

---

## Development & Deployment

```bash
npm install
npm run dev
```

### Typecheck & Static Build

```bash
npm run typecheck
npm run build
```

Static output is generated in `out/` and deployed via `.github/workflows/deploy.yml` (set **GitHub → Settings → Pages → Source** to **GitHub Actions**).

---

## License

MIT License © 2026 Aaditya Raj Singh.
