import { WebcamTester } from "@/components/webcam/webcam-tester";
import { ModuleHeader } from "@/components/ui";
import { getModule } from "@/lib/modules";

export const metadata = {
  title: "Webcam — Peripheral",
};

export default function WebcamPage() {
  const m = getModule("webcam");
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
              <span className="idle-dot mr-2" />
              Permission required
            </div>
            <p className="mono text-xs text-ink-muted max-w-[220px]">
              All media stays in the browser.
            </p>
          </div>
        }
      />
      <WebcamTester />
    </div>
  );
}
