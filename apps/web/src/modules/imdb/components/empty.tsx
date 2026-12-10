import { Film } from "lucide-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export function EmptyImdb() {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Film />
        </EmptyMedia>
        <EmptyTitle>No IMDb titles yet</EmptyTitle>
        <EmptyDescription>Add a title or sync your bookmarks.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
