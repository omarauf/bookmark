import { useNavigate, useSearch } from "@tanstack/react-router";
import type { ListYoutube } from "@workspace/contracts/views/youtube";
import { cn } from "cn";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SyncButton } from "../components/sync";
import { AddYoutubeVideoDialog } from "../dialogs/add-video";

const sortOptions = [
  { value: "addedAt", label: "Recently added" },
  { value: "publishedAt", label: "Newest published" },
  { value: "views", label: "Most viewed" },
  { value: "duration", label: "Shortest first" },
] satisfies { value: NonNullable<ListYoutube["sortBy"]>; label: string }[];

type Props = {
  className?: string;
};

export function YoutubeFilter({ className }: Props) {
  const search = useSearch({ from: "/_authenticated/youtube/" });
  const navigate = useNavigate({ from: "/youtube/" });

  const setFilter = <K extends "q" | "downloadStatus" | "sortBy">(
    key: K,
    value: ListYoutube[K],
  ) => {
    void navigate({
      search: (prev) => ({ ...prev, [key]: value, page: 1 }),
    });
  };

  return (
    <div
      className={cn("flex flex-wrap items-center gap-3 border-border/50 border-b pb-3", className)}
    >
      <div className="relative min-w-50 max-w-sm flex-1">
        <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search youtube..."
          value={search.q ?? ""}
          onChange={(e) => setFilter("q", e.target.value || undefined)}
          className="h-8 border-border/50 pl-8 text-xs"
        />
      </div>

      <Tabs
        value={search.downloadStatus ?? "both"}
        onValueChange={(value) =>
          setFilter(
            "downloadStatus",
            value === "downloaded" || value === "not_downloaded" ? value : undefined,
          )
        }
      >
        <TabsList aria-label="Download status">
          <TabsTrigger value="both">Both</TabsTrigger>
          <TabsTrigger value="downloaded">Downloaded</TabsTrigger>
          <TabsTrigger value="not_downloaded">Not downloaded</TabsTrigger>
        </TabsList>
      </Tabs>

      <Select
        items={sortOptions}
        value={search.sortBy ?? "addedAt"}
        onValueChange={(value) => {
          if (value) setFilter("sortBy", value === "addedAt" ? undefined : value);
        }}
      >
        <SelectTrigger aria-label="Sort videos">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      <div className="ml-auto flex items-center gap-2">
        <AddYoutubeVideoDialog />
        <SyncButton />
      </div>
    </div>
  );
}
