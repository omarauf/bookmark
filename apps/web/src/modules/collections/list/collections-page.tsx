import { Folder } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Main } from "@/layout/main";
import { CollectionFilter } from "@/modules/collections/components/filter";
import { CollectionsContent } from "./collections-content";

export function CollectionsPage() {
  return (
    <Main icon={Folder} className="p-0" layout="fixed" breadcrumbs={[{ label: "Collections" }]}>
      <CollectionFilter className="border-border/50 border-b px-4 py-3" />

      <ScrollArea className="min-h-0 p-4">
        <CollectionsContent />
      </ScrollArea>
    </Main>
  );
}
