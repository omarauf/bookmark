import { TagsIcon } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Main } from "@/layout/main";
import { TagFilter } from "@/modules/tags/components/filter";
import { TagsContent } from "./tags-content";

export function TagsPage() {
  return (
    <Main icon={TagsIcon} className="p-0" layout="fixed" breadcrumbs={[{ label: "Tags" }]}>
      <TagFilter className="border-border/50 border-b px-4 py-3" />

      <ScrollArea className="min-h-0 p-4">
        <TagsContent />
      </ScrollArea>
    </Main>
  );
}
