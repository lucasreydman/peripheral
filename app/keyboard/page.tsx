import { KeyboardTester } from "@/components/keyboard/keyboard-tester";
import { ModuleHeader } from "@/components/ui";
import { getModule } from "@/lib/modules";

export const metadata = {
  title: "Keyboard — Peripheral",
};

export default function KeyboardPage() {
  const m = getModule("keyboard");
  return (
    <div className={m.accentClass}>
      <ModuleHeader
        index={m.index}
        name={m.name}
        tagline={m.tagline}
        description={m.description}
        discipline={m.discipline}
        status={
          <div className="space-y-2">
            <div className="label">
              <span className="live-dot mr-2" />
              Listening for keystrokes
            </div>
            <p className="mono text-xs text-ink-muted max-w-[220px]">
              Focus the window and press any key.
            </p>
          </div>
        }
      />
      <KeyboardTester />
    </div>
  );
}
