import { RadioGroup as Radio } from "@base-ui/react/radio-group";
import { useSidebar } from "@/components/ui/sidebar";
import { IconLayoutCompact } from "../icons/icon-layout-compact";
import { IconLayoutDefault } from "../icons/icon-layout-default";
import { IconLayoutFull } from "../icons/icon-layout-full";
import type { Collapsible } from "../store";
import { getCollapsibleControls, useSettingStore } from "../store";
import { RadioGroupItem } from "./radio-group";
import { SectionTitle } from "./section-title";

export function LayoutConfig() {
  const { open, setOpen } = useSidebar();
  const collapsible = useSettingStore((s) => s.collapsible);
  const { reset, setValue } = getCollapsibleControls();

  const radioState = open ? "default" : collapsible;

  return (
    <div className="space-y-2 max-md:hidden">
      <SectionTitle
        title="Layout"
        showReset={radioState !== "default"}
        onReset={() => {
          setOpen(true);
          reset();
        }}
      />
      <Radio
        value={radioState}
        onValueChange={(v) => {
          if (v === "default") {
            setOpen(true);
            return;
          }
          setOpen(false);
          setValue(v as Collapsible);
        }}
        className="grid w-full max-w-md grid-cols-3 gap-4"
      >
        {[
          {
            value: "default",
            label: "Default",
            icon: IconLayoutDefault,
          },
          {
            value: "icon",
            label: "Compact",
            icon: IconLayoutCompact,
          },
          {
            value: "offcanvas",
            label: "Full layout",
            icon: IconLayoutFull,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </Radio>
      <p className="text-muted-foreground text-sm">
        Choose between default expanded, compact icon-only, or full layout mode
      </p>
    </div>
  );
}
