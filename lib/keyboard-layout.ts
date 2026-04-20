export type Key = {
  code: string;
  label: string;
  sub?: string;
  u?: number; // unit width (1 = 1u)
  role?: "mod" | "space" | "nav" | "num" | "fn" | "esc";
};

export type KeyRow = Key[];

export const mainRows: KeyRow[] = [
  // Function row
  [
    { code: "Escape", label: "Esc", role: "esc", u: 1 },
    { code: "", label: "", u: 1 },
    { code: "F1", label: "F1", role: "fn" },
    { code: "F2", label: "F2", role: "fn" },
    { code: "F3", label: "F3", role: "fn" },
    { code: "F4", label: "F4", role: "fn" },
    { code: "", label: "", u: 0.5 },
    { code: "F5", label: "F5", role: "fn" },
    { code: "F6", label: "F6", role: "fn" },
    { code: "F7", label: "F7", role: "fn" },
    { code: "F8", label: "F8", role: "fn" },
    { code: "", label: "", u: 0.5 },
    { code: "F9", label: "F9", role: "fn" },
    { code: "F10", label: "F10", role: "fn" },
    { code: "F11", label: "F11", role: "fn" },
    { code: "F12", label: "F12", role: "fn" },
  ],
  // Number row
  [
    { code: "Backquote", label: "~", sub: "`" },
    { code: "Digit1", label: "1", sub: "!" },
    { code: "Digit2", label: "2", sub: "@" },
    { code: "Digit3", label: "3", sub: "#" },
    { code: "Digit4", label: "4", sub: "$" },
    { code: "Digit5", label: "5", sub: "%" },
    { code: "Digit6", label: "6", sub: "^" },
    { code: "Digit7", label: "7", sub: "&" },
    { code: "Digit8", label: "8", sub: "*" },
    { code: "Digit9", label: "9", sub: "(" },
    { code: "Digit0", label: "0", sub: ")" },
    { code: "Minus", label: "-", sub: "_" },
    { code: "Equal", label: "=", sub: "+" },
    { code: "Backspace", label: "⌫", u: 2, role: "mod" },
  ],
  // Tab row
  [
    { code: "Tab", label: "Tab", u: 1.5, role: "mod" },
    { code: "KeyQ", label: "Q" },
    { code: "KeyW", label: "W" },
    { code: "KeyE", label: "E" },
    { code: "KeyR", label: "R" },
    { code: "KeyT", label: "T" },
    { code: "KeyY", label: "Y" },
    { code: "KeyU", label: "U" },
    { code: "KeyI", label: "I" },
    { code: "KeyO", label: "O" },
    { code: "KeyP", label: "P" },
    { code: "BracketLeft", label: "[", sub: "{" },
    { code: "BracketRight", label: "]", sub: "}" },
    { code: "Backslash", label: "\\", sub: "|", u: 1.5 },
  ],
  // Caps row
  [
    { code: "CapsLock", label: "Caps", u: 1.75, role: "mod" },
    { code: "KeyA", label: "A" },
    { code: "KeyS", label: "S" },
    { code: "KeyD", label: "D" },
    { code: "KeyF", label: "F" },
    { code: "KeyG", label: "G" },
    { code: "KeyH", label: "H" },
    { code: "KeyJ", label: "J" },
    { code: "KeyK", label: "K" },
    { code: "KeyL", label: "L" },
    { code: "Semicolon", label: ";", sub: ":" },
    { code: "Quote", label: "'", sub: '"' },
    { code: "Enter", label: "↵ Enter", u: 2.25, role: "mod" },
  ],
  // Shift row
  [
    { code: "ShiftLeft", label: "⇧ Shift", u: 2.25, role: "mod" },
    { code: "KeyZ", label: "Z" },
    { code: "KeyX", label: "X" },
    { code: "KeyC", label: "C" },
    { code: "KeyV", label: "V" },
    { code: "KeyB", label: "B" },
    { code: "KeyN", label: "N" },
    { code: "KeyM", label: "M" },
    { code: "Comma", label: ",", sub: "<" },
    { code: "Period", label: ".", sub: ">" },
    { code: "Slash", label: "/", sub: "?" },
    { code: "ShiftRight", label: "⇧ Shift", u: 2.75, role: "mod" },
  ],
  // Bottom row
  [
    { code: "ControlLeft", label: "Ctrl", u: 1.25, role: "mod" },
    { code: "MetaLeft", label: "⌘", u: 1.25, role: "mod" },
    { code: "AltLeft", label: "Alt", u: 1.25, role: "mod" },
    { code: "Space", label: "Space", u: 6.25, role: "space" },
    { code: "AltRight", label: "Alt", u: 1.25, role: "mod" },
    { code: "MetaRight", label: "⌘", u: 1.25, role: "mod" },
    { code: "ContextMenu", label: "▤", u: 1.25, role: "mod" },
    { code: "ControlRight", label: "Ctrl", u: 1.25, role: "mod" },
  ],
];

export const navCluster: KeyRow[] = [
  [
    { code: "PrintScreen", label: "Prt" },
    { code: "ScrollLock", label: "Scr" },
    { code: "Pause", label: "Pause" },
  ],
  [
    { code: "Insert", label: "Ins" },
    { code: "Home", label: "Home" },
    { code: "PageUp", label: "PgUp" },
  ],
  [
    { code: "Delete", label: "Del" },
    { code: "End", label: "End" },
    { code: "PageDown", label: "PgDn" },
  ],
];

export const arrowCluster: KeyRow[] = [
  [{ code: "ArrowUp", label: "↑", role: "nav" }],
  [
    { code: "ArrowLeft", label: "←", role: "nav" },
    { code: "ArrowDown", label: "↓", role: "nav" },
    { code: "ArrowRight", label: "→", role: "nav" },
  ],
];

export const numpad: KeyRow[] = [
  [
    { code: "NumLock", label: "Num", role: "num" },
    { code: "NumpadDivide", label: "/", role: "num" },
    { code: "NumpadMultiply", label: "*", role: "num" },
    { code: "NumpadSubtract", label: "-", role: "num" },
  ],
  [
    { code: "Numpad7", label: "7", role: "num" },
    { code: "Numpad8", label: "8", role: "num" },
    { code: "Numpad9", label: "9", role: "num" },
    { code: "NumpadAdd", label: "+", role: "num" },
  ],
  [
    { code: "Numpad4", label: "4", role: "num" },
    { code: "Numpad5", label: "5", role: "num" },
    { code: "Numpad6", label: "6", role: "num" },
  ],
  [
    { code: "Numpad1", label: "1", role: "num" },
    { code: "Numpad2", label: "2", role: "num" },
    { code: "Numpad3", label: "3", role: "num" },
    { code: "NumpadEnter", label: "↵", role: "num" },
  ],
  [
    { code: "Numpad0", label: "0", role: "num", u: 2 },
    { code: "NumpadDecimal", label: ".", role: "num" },
  ],
];

export function allCodes(): string[] {
  const out = new Set<string>();
  [mainRows, navCluster, arrowCluster, numpad].forEach((group) =>
    group.forEach((row) => row.forEach((k) => k.code && out.add(k.code)))
  );
  return [...out];
}
