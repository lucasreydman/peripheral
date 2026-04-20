# Peripheral — CLAUDE.md

Guidance for any AI agent (Claude Code, Cursor, Copilot, etc.) working in this repo.

---

## What this project is

Peripheral is a **single-page, browser-native diagnostic console** that combines five peripheral testers — keyboard, mouse, webcam, microphone, headphones — into one coherent site. Everything runs client-side using Web Platform APIs; there is no backend.

The product differentiates on **design** (editorial typography, warm paper palette, hairline rules) and **cohesion** (one nav, one layout grammar for every module).

---

## Stack

- **Next.js 16** App Router with Turbopack
- **React 19**
- **TypeScript strict**
- **Tailwind CSS v4** — tokens are declared in `app/globals.css` under `@theme inline`
- **Web APIs only** — no third-party UI, charting, audio, or video libraries

### Why these choices

- Next.js + Vercel for zero-config deployment and per-page static export.
- Tailwind v4 because the `@theme` directive keeps the token system readable and lets us generate utilities like `bg-paper`, `text-ink`, `text-accent` from a single source of truth.
- No external UI library — the aesthetic is bespoke and a library would undermine it.

---

## Key commands

```bash
npm run dev              # dev server on :3000
npm run build            # production build (must stay green)
npm run start            # run the built app
npm run lint             # eslint via next lint
```

When you change anything in the app, **run `npm run build` before committing** to confirm TypeScript + Turbopack compile.

---

## Code conventions

- **Client components** are annotated with `"use client"`. Every tester is client-only because they use browser event streams, `MediaStream`, or `AudioContext`.
- **Server components** are preferred for layout / copy.
- Styling uses Tailwind utilities **plus** the semantic tokens declared in `app/globals.css`:
  - `bg-paper`, `bg-card`, `text-ink`, `text-ink-muted`, `text-accent`, `border-line` (via `*` selector), `.hr-t` / `.hr-b` hairlines, `.label` for the all-caps mono labels.
  - Module pages set a wrapper class like `mod-keyboard`, `mod-mouse` etc. which scopes the `--mod` CSS var; use `text-[var(--mod)]` and `bg-[var(--mod-soft)]` inside that scope.
- **Typography helpers** are `.display`, `.display-italic`, `.mono`, `.label`, `.caps-tight`. Prefer them over ad-hoc font-family rules.
- **Do not introduce external UI libraries** (shadcn, Radix, Headless UI, Material, etc.). The design is bespoke — add what you need in `components/ui.tsx` instead.
- **Do not add analytics or tracking.** The privacy story is part of the product.
- **Accessibility:** every button/link gets a visible focus ring via the `:focus-visible` rule in `globals.css`. Keep `aria-label` on icon-only buttons. Don't suppress outlines.

---

## Adding a new tester module

1. Add an entry to `lib/modules.ts` with index, slug, tagline, description, accent class, and href.
2. Create `components/<slug>/<slug>-tester.tsx` and `app/<slug>/page.tsx`.
3. Reuse the `ModuleHeader`, `Panel`, `Spec`, and `Button` helpers in `components/ui.tsx`.
4. Add a module-accent block in `globals.css` under the `/* Module accent */` section (both light and dark variants).
5. `npm run build` — every page must stay static and prerender cleanly.

---

## Design rules (don't drift)

- **Instrument Serif** (display) + **Inter Tight** (body) + **JetBrains Mono** (labels/data). Do not swap or add fonts without a very good reason.
- Use **hairlines** (`var(--line)`) and **numbered sections** (`§ 01`, `§ 02` …). No box-shadows, no rounded cards.
- **One accent color** per page — the module's `--mod`. Don't paint interfaces with multiple accents.
- **Keep copy editorial and direct.** Short sentences, serif italic for the emotional line, mono for the spec line.
- **Animations** are small and intentional: reveals on page load, hover-arrow translation, hairline underlines. Avoid general bounce or wiggle.

---

## Privacy guarantees (must be preserved)

- No network requests are made from the app other than the Next.js chunk + font files from Google Fonts (via `next/font`, self-hosted at build time).
- `MediaStream` objects (camera/mic) are never sent to a server.
- No cookies. `localStorage` only stores the `peripheral-theme` preference.

If you add a feature, check that these three still hold.

---

## Testing by hand

Production build + manual smoke-test across all five modules:

```bash
npm run build && npm run start
```

Open `http://localhost:3000` and exercise:

- **/** — fonts load, live system readout updates every second, dark-mode toggle persists after reload.
- **/keyboard** — press keys, see highlights + event log; coverage % advances.
- **/mouse** — click L/R/M/wheel-click; scroll; verify motion trail fades; Back/Forward if hardware permits.
- **/webcam** — grant permission, confirm FPS ticks, snapshot downloads a PNG.
- **/microphone** — grant permission, confirm spectrum + meter respond, record a 5-second sample and play it back.
- **/headphones** — put on headphones at low volume, verify L/R isolation, run sweep, run balance sweep.

---

## Deployment

Production deployment is **Vercel**. The project is linked to a GitHub repo; pushes to `main` trigger auto-deploys. Preview URLs are generated for every branch.

Environment variables: **none required.**
