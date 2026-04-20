import Link from "next/link";
import { modules } from "@/lib/modules";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-paper/80 backdrop-blur-md hr-bs">
      <div className="max-w-[1360px] mx-auto grid grid-cols-12 items-center h-14 px-5 md:px-8">
        <Link href="/" className="col-span-3 flex items-center gap-2 group">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full bg-ink group-hover:bg-accent transition-colors"
            aria-hidden
          />
          <span className="font-semibold tracking-tight">Peripheral</span>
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
