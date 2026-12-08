import { Link } from "@tanstack/react-router";
import { Logo } from "@/assets/logo";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export function AppTitle() {
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="gap-0 py-0 hover:bg-transparent active:bg-transparent"
          render={
            <div>
              <Link
                to="/"
                onClick={() => setOpenMobile(false)}
                className="flex flex-1 items-center gap-3 text-start leading-tight"
              >
                <Logo className="size-6!" />
                <div className="flex flex-1 flex-col text-start font-bold text-lg leading-tight">
                  LinkMind
                </div>
              </Link>
            </div>
          }
        />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
