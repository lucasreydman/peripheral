import { HeadphonesTester } from "@/components/headphones/headphones-tester";
import { ModuleHeader } from "@/components/ui";
import { getModule } from "@/lib/modules";

export const metadata = {
  title: "Headphones — DeskVitals",
};

export default function HeadphonesPage() {
  const m = getModule("headphones");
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
              Web Audio ready
            </div>
            <p className="mono text-xs text-ink-muted max-w-[220px]">
              Put your headphones on. Start at low volume.
            </p>
          </div>
        }
      />
      <HeadphonesTester />
    </div>
  );
}
