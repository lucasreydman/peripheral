import Link from "next/link";
import { modules } from "@/lib/modules";
import { SystemReadout } from "@/components/system-readout";
import { Marquee } from "@/components/marquee";

export default function Home() {
  return (
    <>
      {/* ========= HERO ========= */}
      <section className="bg-paper-grid hr-b relative overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 pt-16 md:pt-24 pb-16 md:pb-24 grid grid-cols-12 gap-6">
          {/* Left meta column */}
          <div className="col-span-12 md:col-span-3 flex flex-col justify-between gap-6">
            <div>
              <div className="label">Index</div>
              <div className="label mt-1">01 — 2026</div>
            </div>
            <div className="hidden md:block">
              <div className="label mb-3">Modules</div>
              <ul className="space-y-1.5">
                {modules.map((m) => (
                  <li key={m.slug}>
                    <Link
                      href={m.href}
                      className="flex items-baseline gap-3 group"
                    >
                      <span className="mono text-xs text-ink-muted group-hover:text-ink transition-colors">
                        {m.index}
                      </span>
                      <span className="ink-link text-sm">{m.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Display headline */}
          <div className="col-span-12 md:col-span-9">
            <h1 className="display text-[15vw] md:text-[11vw] lg:text-[9.5rem] leading-[0.88] text-ink">
              Test your
              <br />
              <span className="display-italic text-accent">peripherals</span>
              <span className="display text-ink">.</span>
            </h1>
            <div className="mt-10 grid grid-cols-12 gap-6">
              <p className="col-span-12 md:col-span-7 text-xl md:text-2xl leading-snug text-ink-2 max-w-2xl">
                A precision diagnostic console for every input and output
                device on your desk.{" "}
                <span className="display-italic text-ink-muted">
                  Keyboard, mouse, camera, microphone, headphones
                </span>{" "}
                — measured, charted, and certified in the browser.
              </p>
              <div className="col-span-12 md:col-span-5 md:pl-8 md:hr-l">
                <SystemReadout />
              </div>
            </div>
          </div>
        </div>

        {/* Corner marks */}
        <span
          aria-hidden
          className="absolute top-3 left-3 mono text-[10px] text-ink-faint"
        >
          ┌
        </span>
        <span
          aria-hidden
          className="absolute top-3 right-3 mono text-[10px] text-ink-faint"
        >
          ┐
        </span>
        <span
          aria-hidden
          className="absolute bottom-3 left-3 mono text-[10px] text-ink-faint"
        >
          └
        </span>
        <span
          aria-hidden
          className="absolute bottom-3 right-3 mono text-[10px] text-ink-faint"
        >
          ┘
        </span>
      </section>

      {/* ========= MARQUEE ========= */}
      <Marquee>
        <span>◦ Zero install</span>
        <span>◦ 100% browser</span>
        <span>◦ No tracking</span>
        <span>◦ Built on the Web Platform</span>
        <span>◦ Keyboard · Mouse · Webcam · Mic · Headphones</span>
        <span>◦ Instrumented by Web Audio, Media Streams, Pointer Events</span>
      </Marquee>

      {/* ========= MODULES GRID ========= */}
      <section className="hr-t hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 pt-12 pb-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-4">
            <span className="label">§ 02</span>
            <h2 className="display text-3xl md:text-5xl">Diagnostic modules</h2>
          </div>
          <span className="label hidden md:inline">
            {modules.length} modules · ∞ passes
          </span>
        </div>

        <div className="max-w-[1360px] mx-auto px-5 md:px-8 pb-4 grid grid-cols-12 hr-t">
          {modules.map((m) => (
            <Link
              key={m.slug}
              href={m.href}
              className={`module-card group ${m.accentClass} col-span-12 md:col-span-6 lg:col-span-4 hr-b lg:hr-r px-6 py-10 md:py-12 min-h-[280px] flex flex-col justify-between relative`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="label">{m.discipline}</div>
                  <div className="mt-8 display text-6xl md:text-7xl">
                    {m.name}
                  </div>
                </div>
                <div className="mono text-5xl md:text-6xl text-[var(--mod)] leading-none">
                  {m.index}
                </div>
              </div>
              <div className="mt-10 flex items-end justify-between gap-4">
                <p className="display-italic text-xl md:text-2xl max-w-xs leading-tight text-ink-2">
                  {m.tagline}
                </p>
                <span className="arrow mono text-xl text-[var(--mod)]">→</span>
              </div>
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 h-[2px] scale-x-0 origin-left bg-[var(--mod)] transition-transform duration-500 group-hover:scale-x-100"
              />
            </Link>
          ))}

          {/* Closing slot — manifesto */}
          <div className="col-span-12 md:col-span-6 lg:col-span-4 hr-b px-6 py-10 md:py-12 min-h-[280px] flex flex-col justify-between bg-card/50">
            <div>
              <div className="label">Philosophy</div>
              <p className="mt-6 display-italic text-2xl md:text-3xl leading-tight">
                &ldquo;The best diagnostic is the one you&rsquo;ll actually
                run.&rdquo;
              </p>
            </div>
            <p className="mono text-xs text-ink-muted">
              — Every test in Peripheral finishes in under sixty seconds.
            </p>
          </div>
        </div>
      </section>

      {/* ========= PHILOSOPHY ========= */}
      <section className="hr-b">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-16 md:py-24 grid grid-cols-12 gap-8">
          <div className="col-span-12 md:col-span-4">
            <div className="label">§ 03</div>
            <h2 className="display text-5xl md:text-6xl mt-3">
              Better than the
              <br />
              <span className="display-italic">other ones</span>.
            </h2>
          </div>
          <div className="col-span-12 md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
            {[
              {
                k: "01",
                t: "No ads, no tracking",
                b: "Competitors fund themselves on banners and affiliate redirects. Peripheral runs locally and ships nothing to a server — it has no server.",
              },
              {
                k: "02",
                t: "One console, five modules",
                b: "Instead of a scattered set of single-purpose sites, every test lives under one coherent design. Switch modules from the same header.",
              },
              {
                k: "03",
                t: "Designed, not templated",
                b: "Instrument Serif over generic sans. Warm paper over cold white. Hairlines over drop shadows. Every mark is chosen, not inherited.",
              },
              {
                k: "04",
                t: "Platform-native",
                b: "Pointer Events, MediaStream, Web Audio, Keyboard API. No proprietary shims, no Flash-era fallbacks, no install prompts.",
              },
            ].map((x) => (
              <div key={x.k} className="hr-t pt-4">
                <div className="flex items-baseline gap-4">
                  <span className="mono text-sm text-accent">{x.k}</span>
                  <h3 className="display text-2xl">{x.t}</h3>
                </div>
                <p className="mt-2 text-ink-muted max-w-md">{x.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========= CTA ========= */}
      <section className="hr-b bg-noise relative">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-20 md:py-28 relative z-10">
          <div className="label">§ 04 — Begin</div>
          <h2 className="display text-6xl md:text-9xl mt-4 leading-[0.9] max-w-5xl">
            Start with any
            <br />
            <Link
              href="/keyboard"
              className="display-italic text-accent ink-link"
            >
              module
            </Link>
            .
          </h2>
          <div className="mt-10 flex flex-wrap gap-3">
            {modules.map((m) => (
              <Link
                key={m.slug}
                href={m.href}
                className={`${m.accentClass} inline-flex items-center gap-2 border border-[var(--line-strong)] px-4 py-2 hover:bg-[var(--mod)] hover:text-[var(--accent-ink)] hover:border-[var(--mod)] transition-colors`}
              >
                <span className="mono text-xs">{m.index}</span>
                <span>{m.name}</span>
                <span className="mono">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
