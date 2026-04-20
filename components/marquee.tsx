import type { ReactNode } from "react";

export function Marquee({ children }: { children: ReactNode }) {
  return (
    <div className="hr-b overflow-hidden">
      <div className="flex whitespace-nowrap marquee py-3 gap-10 label text-sm">
        <div className="flex gap-10 shrink-0">{children}</div>
        <div className="flex gap-10 shrink-0" aria-hidden>
          {children}
        </div>
        <div className="flex gap-10 shrink-0" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
