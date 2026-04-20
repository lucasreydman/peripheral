import Link from "next/link";
import { modules } from "@/lib/modules";
import { ThemeToggle } from "./theme-toggle";

function HeartGlyph() {
  return (
    <svg
      width="18"
      height="16"
      viewBox="0 0 36 32"
      fill="none"
      className="shrink-0 text-ink group-hover:text-accent transition-colors"
      aria-hidden
    >
      <path
        d="M1 18h7l3-9 4 18 3.5-10 2.5 5h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-paper/80 backdrop-blur-md hr-bs">
      <div className="max-w-[1360px] mx-auto grid grid-cols-12 items-center h-14 px-5 md:px-8">
        <Link href="/" className="col-span-3 flex items-center gap-2 group">
          <HeartGlyph />
          <span className="font-semibold tracking-tight">DeskVitals</span>
          <span className="label hidden sm:inline pl-2">v1.0</span>
        </Link>

        <nav className="col-span-6 hidden md:flex items-center justify-center gap-1">
          {modules.map((m) => (
            <Link
              key={m.slug}
              href={m.href}
              className="label px-3 py-1.5 hover:text-ink transition-colors"
            >
              <span className="mr-1.5">{m.index}</span>
              {m.name}
            </Link>
          ))}
        </nav>

        <div className="col-span-9 md:col-span-3 flex items-center justify-end gap-3">
          <span className="label hidden sm:inline">
            <span className="live-dot mr-2" aria-hidden />
            Online
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
