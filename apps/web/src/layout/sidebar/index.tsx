import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useSettingStore } from "@/preferences/store";
import { AppTitle } from "./app-title";
import { navGroups } from "./nav-data";
import { NavGroup } from "./nav-group";
import { NavUser } from "./nav-user";

export function AppSidebar() {
  const collapsible = useSettingStore((state) => state.collapsible);
  const variant = useSettingStore((state) => state.variant);

  return (
    <Sidebar collapsible={collapsible} variant={variant}>
      <SidebarHeader>
        <AppTitle />
        {/* <OrganizationSwitcher /> */}
      </SidebarHeader>
      <ScrollArea className="h-full min-h-0" scrollbarVisibility="hover">
        <SidebarContent>
          {navGroups.map((props, i) => (
            <NavGroup key={props.title ?? i} {...props} />
          ))}
        </SidebarContent>
      </ScrollArea>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
