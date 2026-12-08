import { RadioGroup as Radio } from "@base-ui/react/radio-group";
import { IconSidebarFloating } from "../icons/icon-sidebar-floating";
import { IconSidebarInset } from "../icons/icon-sidebar-inset";
import { IconSidebarSidebar } from "../icons/icon-sidebar-sidebar";
import { getVariantControls, useSettingStore } from "../store";
import { RadioGroupItem } from "./radio-group";
import { SectionTitle } from "./section-title";

export function SidebarConfig() {
  const { isChanged, reset, setValue } = getVariantControls();
  const variant = useSettingStore((s) => s.variant);

  return (
    <div className="space-y-2 max-md:hidden">
      <SectionTitle title="Sidebar" showReset={isChanged()} onReset={reset} />
      <Radio
        value={variant}
        onValueChange={setValue}
        className="grid w-full max-w-md grid-cols-3 gap-4"
      >
        {[
          {
            value: "inset",
            label: "Inset",
            icon: IconSidebarInset,
          },
          {
            value: "floating",
            label: "Floating",
            icon: IconSidebarFloating,
          },
          {
            value: "sidebar",
            label: "Sidebar",
            icon: IconSidebarSidebar,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </Radio>
      <p className="text-muted-foreground text-sm">
        Choose between inset, floating, or standard sidebar layout
      </p>
    </div>
  );
}
