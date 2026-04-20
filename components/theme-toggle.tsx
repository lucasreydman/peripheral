"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    setDark(document.documentElement.getAttribute("data-theme") === "dark");
  }, []);

  if (dark === null) {
    return (
      <span
        className="label inline-flex items-center gap-2 px-2 py-1"
        aria-hidden
      >
        ◐
      </span>
    );
  }

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    try {
      localStorage.setItem("deskvitals-theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="label inline-flex items-center gap-2 px-2 py-1 hover:text-ink transition-colors"
    >
      <span aria-hidden>{dark ? "◑" : "◐"}</span>
      <span className="hidden sm:inline">{dark ? "Night" : "Day"}</span>
    </button>
  );
}
