# DeskVitals

**A bedside monitor for your hardware.**

DeskVitals is a single-page, browser-native console that checks the vital signs of your **keyboard, mouse, webcam, microphone, and headphones**. Each peripheral gets its own ward; the whole chart lives under one editorial design.

> No downloads. No accounts. No tracking. No server. Every workup runs in the tab in front of you.

---

## The monitor

The homepage opens on a live hospital-style vital screen — phosphor-green ECG trace, cyan pulse-oximeter wave, numeric readouts for your browser's real measurements (frame rate, cores, memory, RTT, device-pixel ratio). It sets the tone for the rest of the site: you are the patient, and your desk is the patient's body.

## Modules

| # | Module | What it checks |
| - | --- | --- |
| 01 | **Keyboard** | Every physical key on a 104-key layout, coverage %, event stream, Keyboard Layout Map detection (QWERTY / AZERTY / custom), multi-key / chord capture. |
| 02 | **Mouse** | Buttons L/R/M/Back/Forward, scroll wheel integrity, double-click chatter detection, CPS meter, polling rate estimate, real-time motion trail. |
| 03 | **Webcam** | Live preview, detected resolution, aspect ratio, advertised vs. measured FPS, device picker, mirror toggle, downloadable snapshot. |
| 04 | **Microphone** | Live spectrum analysis (128-bin FFT), RMS peak meter with hold, 5-second record/playback, echo-cancel / noise-suppress / auto-gain detection. |
| 05 | **Headphones** | Stereo channel isolation (L / C / R), 20 Hz → 20 kHz logarithmic sweep, palette of pure tones (30 Hz – 20 kHz), L↔R pan sweep for balance, protective-volume slider. |

Every module has its own route (`/keyboard`, `/mouse`, `/webcam`, `/microphone`, `/headphones`) and a color-coded accent.

---

## Design

DeskVitals is deliberately _not_ another generic tester site:

- **Editorial typography** — Instrument Serif display, Inter Tight body, JetBrains Mono for every readout.
- **Warm paper, deep ink, electric ultramarine.** Hairline rules and numbered sections (§ 01 / § 02) replace drop shadows and rounded cards.
- **One design language, five modules.** All testers share a layout grammar so switching between them is frictionless.
- **A hospital monitor on the front page** — phosphor-green ECG trace over a fine grid, numeric vitals beside it, stable / alarm / sweep chrome. A knowing visual anchor for the name.
- **Dark mode** honors `prefers-color-scheme` and remembers your choice in `localStorage`.

---

## Tech stack

- **Next.js 16** (App Router, Turbopack, static export per page)
- **React 19**
- **TypeScript** strict
- **Tailwind CSS v4** with `@theme inline` tokens
- **Web Platform APIs** only — `KeyboardEvent`, Pointer Events, `requestVideoFrameCallback`, `MediaStream`, `MediaRecorder`, `AudioContext`, `AnalyserNode`, `StereoPannerNode`, `OscillatorNode`, `navigator.keyboard.getLayoutMap()`

No UI libraries. No charting libraries. No analytics. No cookies.

---

## Running locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run start        # serve the built app
npm run lint         # ESLint via Next.js
```

---

## Project layout

```
app/
  layout.tsx                # root layout, fonts, header/footer
  page.tsx                  # /  dashboard (hero + vital screen + modules + CTA)
  globals.css               # design tokens, typography, utilities
  keyboard/page.tsx         # /keyboard
  mouse/page.tsx            # /mouse
  webcam/page.tsx           # /webcam
  microphone/page.tsx       # /microphone
  headphones/page.tsx       # /headphones

components/
  site-header.tsx           # sticky nav with module links + theme toggle
  site-footer.tsx
  theme-init.tsx            # pre-hydration theme script
  theme-toggle.tsx
  marquee.tsx
  vital-screen.tsx          # canvas-rendered ECG + pleth hospital monitor
  system-readout.tsx        # live browser / hardware readout helper
  ui.tsx                    # Button, Spec row, ModuleHeader, Panel
  keyboard/keyboard-tester.tsx
  mouse/mouse-tester.tsx
  webcam/webcam-tester.tsx
  microphone/mic-tester.tsx
  headphones/headphones-tester.tsx

lib/
  modules.ts                # module metadata (index, slug, tagline, accent)
  keyboard-layout.ts        # full 104-key map with event.code + sub legends
  cn.ts                     # tiny class-name helper
```

---

## Deployment

DeskVitals is built to deploy on Vercel. Every module page is static and shipped as prerendered HTML — client components kick in only once you interact.

```bash
vercel          # preview
vercel --prod   # production
```

---

## Privacy

DeskVitals is a **client-only** app. There is no server-side logging, no analytics, no third-party scripts. When you grant camera or microphone access, the stream is processed in-browser via `MediaStream` and `AudioContext` and is never transmitted off-device.

---

## License

MIT.
