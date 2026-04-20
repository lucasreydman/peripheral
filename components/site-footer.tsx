import Link from "next/link";
import { modules } from "@/lib/modules";

export function SiteFooter() {
  return (
    <footer className="hr-t mt-20">
      <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-12 grid grid-cols-12 gap-8">
        <div className="col-span-12 md:col-span-5">
          <h3 className="display text-5xl md:text-6xl">
            DeskVitals<span className="display-italic text-ink-muted">.</span>
          </h3>
          <p className="mt-4 max-w-sm text-ink-muted">
            A bedside monitor for your hardware — keyboard, mouse, webcam,
            microphone and headphones — charted entirely in your browser.
          </p>
        </div>

        <div className="col-span-6 md:col-span-3">
          <div className="label mb-4">Modules</div>
          <ul className="space-y-2">
            {modules.map((m) => (
              <li key={m.slug}>
                <Link href={m.href} className="ink-link">
                  <span className="mono text-ink-muted mr-2">{m.index}</span>
                  {m.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-6 md:col-span-2">
          <div className="label mb-4">Project</div>
          <ul className="space-y-2">
            <li>
              <a
                href="https://github.com/lucasreydman/deskvitals"
                className="ink-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </li>
            <li>
              <Link href="/" className="ink-link">
                Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div className="col-span-12 md:col-span-2">
          <div className="label mb-4">Colophon</div>
          <p className="mono text-xs text-ink-muted">
            Instrument Serif · Inter Tight · JetBrains Mono
          </p>
          <p className="mono text-xs text-ink-muted mt-2">
            Next.js · Tailwind · Web APIs
          </p>
        </div>
      </div>

      <div className="hr-t">
        <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-4 flex flex-wrap items-center justify-between gap-2 label">
          <span>© {new Date().getFullYear()} DeskVitals</span>
          <span>
            <span className="live-dot mr-2" aria-hidden />
            All systems operational
          </span>
          <span>Made in the browser</span>
        </div>
      </div>
    </footer>
  );
}
