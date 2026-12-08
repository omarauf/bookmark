import { ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { CollectionTree } from "@/modules/collections/components/tree";
import { Filter } from "@/modules/post/filter";
import { InstagramVirtualContent } from "./instagram-virtual-content";

export function InstagramVirtualPage() {
  return (
    <div
      className="h-full w-full gap-1 overflow-hidden bg-sidebar"
      style={{ display: "grid", gridTemplateRows: "auto 1fr" }}
    >
      {/* TOP BAR */}
      {/* <Header className="rounded-sm bg-background">
        <CollectionBreadcrumb />
      </Header> */}

      <ResizablePanelGroup orientation="horizontal" className="flex h-full min-h-0 gap-1">
        <ResizablePanel defaultSize="20%" className="shrink-0">
          <CollectionTree className="h-full rounded-sm" />
        </ResizablePanel>

        {/*<ResizableHandle />*/}

        <ResizablePanel
          defaultSize="80%"
          className="flex grow flex-col overflow-auto rounded-sm bg-background"
        >
          {/* FILTER */}
          <Filter className="sticky" />

          {/* MAIN */}
          <InstagramVirtualContent />
        </ResizablePanel>

        {/*<ResizableHandle className="transition-colors hover:bg-primary" />*/}

        {/* PREVIEW */}
        {/*<ResizablePanel
          collapsible
          minSize={100}
          defaultSize="30%"
          className="w-40 shrink-0 rounded-sm bg-background"
        >
          <div className="p-2">Preview</div>
        </ResizablePanel>*/}
      </ResizablePanelGroup>
    </div>
  );
}
