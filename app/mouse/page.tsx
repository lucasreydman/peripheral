import { MouseTester } from "@/components/mouse/mouse-tester";
import { ModuleHeader } from "@/components/ui";
import { getModule } from "@/lib/modules";

export const metadata = {
  title: "Mouse — Peripheral",
};

export default function MousePage() {
  const m = getModule("mouse");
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
              Pointer events active
            </div>
            <p className="mono text-xs text-ink-muted max-w-[220px]">
              Hover the test field. Click, scroll & drag.
            </p>
          </div>
        }
      />
      <MouseTester />
    </div>
  );
}
