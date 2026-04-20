export type ModuleSlug =
  | "keyboard"
  | "mouse"
  | "webcam"
  | "microphone"
  | "headphones";

export type Module = {
  index: string;
  slug: ModuleSlug;
  name: string;
  tagline: string;
  description: string;
  discipline: string;
  accentClass: string;
  href: string;
};

export const modules: Module[] = [
  {
    index: "01",
    slug: "keyboard",
    name: "Keyboard",
    tagline: "Every key accounted for.",
    description:
      "Press, chord, hold. Map coverage across your entire layout — modifiers, function row, numpad, arrows.",
    discipline: "Input",
    accentClass: "mod-keyboard",
    href: "/keyboard",
  },
  {
    index: "02",
    slug: "mouse",
    name: "Mouse",
    tagline: "Click, scroll, trace.",
    description:
      "Button integrity, double-click chatter, scroll step fidelity, polling rate, trace path & velocity.",
    discipline: "Input",
    accentClass: "mod-mouse",
    href: "/mouse",
  },
  {
    index: "03",
    slug: "webcam",
    name: "Webcam",
    tagline: "See yourself see yourself.",
    description:
      "Stream preview, resolution & FPS capture, snapshot, device enumeration, permission state.",
    discipline: "Vision",
    accentClass: "mod-webcam",
    href: "/webcam",
  },
  {
    index: "04",
    slug: "microphone",
    name: "Microphone",
    tagline: "Read the room.",
    description:
      "Live waveform, peak meter, sample rate, latency, capture test with playback.",
    discipline: "Audio in",
    accentClass: "mod-microphone",
    href: "/microphone",
  },
  {
    index: "05",
    slug: "headphones",
    name: "Headphones",
    tagline: "Map the whole spectrum.",
    description:
      "Stereo channels, 20 Hz – 20 kHz sweep, bass response, balance, binaural placement.",
    discipline: "Audio out",
    accentClass: "mod-headphones",
    href: "/headphones",
  },
];

export function getModule(slug: ModuleSlug): Module {
  const m = modules.find((x) => x.slug === slug);
  if (!m) throw new Error(`Unknown module ${slug}`);
  return m;
}
