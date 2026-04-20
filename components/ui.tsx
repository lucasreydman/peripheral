import { cn } from "@/lib/cn";
import Link from "next/link";
import type { ReactNode } from "react";

/* ------------------------------------------------------------------
   Button — primary (filled) and ghost (hairline outline)
   ------------------------------------------------------------------ */

type BtnProps = {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: "primary" | "ghost" | "danger";
  size?: "md" | "sm" | "lg";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
};

export function Button({
  children,
  onClick,
  href,
  variant = "primary",
  size = "md",
  className,
  disabled,
  type = "button",
}: BtnProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-medium tracking-tight transition-colors disabled:opacity-40 disabled:pointer-events-none";
  const sizes = {
    sm: "h-8 px-3 text-xs",
    md: "h-10 px-4 text-sm",
    lg: "h-12 px-6 text-base",
  };
  const variants = {
    primary:
      "bg-ink text-paper hover:bg-accent hover:text-[var(--accent-ink)]",
    ghost:
      "bg-transparent text-ink border border-[var(--line-strong)] hover:border-ink",
    danger: "bg-[var(--hot)] text-white hover:opacity-90",
  };
  const cls = cn(base, sizes[size], variants[variant], className);

  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------
   Spec rows
   ------------------------------------------------------------------ */

export function Spec({
  label,
  value,
  highlight,
}: {
  label: string;
  value: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2 hr-b last:border-b-0">
      <span className="label shrink-0">{label}</span>
      <span
        className={cn(
          "mono text-sm text-right tabular-nums",
          highlight && "text-[var(--mod,var(--accent))]"
        )}
      >
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------
   Tick indicator (for yes/no/live states)
   ------------------------------------------------------------------ */

export function Tick({ on, label }: { on: boolean; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={cn(
          "inline-block w-2 h-2 rounded-full",
          on ? "bg-[var(--live)]" : "bg-[var(--ink-faint)]"
        )}
        aria-hidden
      />
      {label && <span className="label">{label}</span>}
    </span>
  );
}

/* ------------------------------------------------------------------
   Module page header — used on every /keyboard, /mouse, etc.
   ------------------------------------------------------------------ */

export function ModuleHeader({
  index,
  name,
  tagline,
  description,
  discipline,
  status,
}: {
  index: string;
  name: string;
  tagline: string;
  description: string;
  discipline: string;
  status?: ReactNode;
}) {
  return (
    <section className="hr-b">
      <div className="max-w-[1360px] mx-auto px-5 md:px-8 pt-14 pb-12 grid grid-cols-12 gap-8">
        <div className="col-span-12 md:col-span-3">
          <div className="label">Module {index}</div>
          <div className="label mt-1">{discipline}</div>
        </div>

        <div className="col-span-12 md:col-span-6">
          <h1 className="display text-6xl md:text-8xl text-ink">
            {name}
            <span className="display-italic text-[var(--mod)]">.</span>
          </h1>
          <p className="mt-6 text-xl md:text-2xl display-italic text-ink-2 max-w-xl leading-tight">
            {tagline}
          </p>
          <p className="mt-4 max-w-lg text-ink-muted">{description}</p>
        </div>

        <div className="col-span-12 md:col-span-3 flex md:justify-end md:items-start">
          {status}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Generic panel
   ------------------------------------------------------------------ */

export function Panel({
  title,
  step,
  children,
  className,
  toolbar,
}: {
  title?: string;
  step?: string;
  children: ReactNode;
  className?: string;
  toolbar?: ReactNode;
}) {
  return (
    <section className={cn("hr-b", className)}>
      <div className="max-w-[1360px] mx-auto px-5 md:px-8 py-10">
        {(title || step) && (
          <div className="flex items-baseline justify-between mb-6">
            <div className="flex items-baseline gap-4">
              {step && <span className="label">{step}</span>}
              {title && (
                <h2 className="display text-3xl md:text-4xl">{title}</h2>
              )}
            </div>
            {toolbar}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
