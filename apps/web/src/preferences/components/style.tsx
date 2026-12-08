import { cn } from "cn";
import { getStyleControls, useSettingStore } from "../store";
import { SectionTitle } from "./section-title";

export function StyleConfig() {
  const styleSetting = useSettingStore((s) => s.style);
  const { reset, setValue, isChanged } = getStyleControls();

  const items = [
    { value: "default", label: "Default" },
    { value: "one", label: "Azure" },
    { value: "two", label: "Lime" },
    { value: "three", label: "Indigo" },
  ] as const;

  return (
    <div className="space-y-2">
      <SectionTitle title="Style" showReset={isChanged()} onReset={reset} />

      <div className="grid w-full max-w-md grid-cols-4 gap-4">
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            className={cn(
              "flex aspect-video cursor-pointer items-center justify-center rounded-md border border-border transition-all duration-200",
              "hover:scale-[1.02] hover:border-primary/50 hover:bg-muted",
              "active:scale-[0.98]",
              styleSetting === item.value && "bg-muted ring-2 ring-primary",
            )}
            onClick={() => setValue(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="text-muted-foreground text-sm">Choose a color palette and typographic style</p>
    </div>
  );
}
