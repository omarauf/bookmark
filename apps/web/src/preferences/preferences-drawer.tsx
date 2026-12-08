import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSidebar } from "@/components/ui/sidebar";
import { DirConfig } from "./components/direction";
import { LayoutConfig } from "./components/layout";
import { SidebarConfig } from "./components/sidebar";
import { StyleConfig } from "./components/style";
import { ThemeConfig } from "./components/theme";
import { getCollapsibleControls, getDirectionControls } from "./store";
import { useTheme } from "./theme/provider";

export function PreferencesDrawer() {
  const { setOpen } = useSidebar();
  const { resetTheme } = useTheme();

  const collapsibleControls = getCollapsibleControls();
  const variantControls = getCollapsibleControls();
  const directionControls = getDirectionControls();

  const handleReset = () => {
    setOpen(true);
    resetTheme();
    directionControls.reset();
    variantControls.reset();
    collapsibleControls.reset();
  };

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button size="icon" variant="ghost">
            <Settings aria-hidden="true" />
          </Button>
        }
      />
      <SheetContent className="flex flex-col">
        <SheetHeader className="pb-0 text-start">
          <SheetTitle>Theme Settings</SheetTitle>
          <SheetDescription>
            Adjust the appearance and layout to suit your preferences.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="min-h-0">
          <div className="space-y-4 px-4">
            <StyleConfig />
            <ThemeConfig />
            <SidebarConfig />
            <LayoutConfig />
            <DirConfig />
          </div>
        </ScrollArea>
        <SheetFooter className="gap-2">
          <Button
            variant="destructive"
            onClick={handleReset}
            aria-label="Reset all settings to default values"
          >
            Reset
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
