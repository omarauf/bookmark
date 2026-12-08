import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { PostSchemas } from "@workspace/contracts/views/post";
import { useEffect } from "react";
import { useAppForm } from "@/components/form";
import { Button } from "@/components/ui/button";
import { orpc } from "@/integrations/orpc";
import { cn } from "@/lib/utils";
import { LayoutToggle } from "@/modules/collections/components/layout-toggle";
import { containsData } from "@/utils/object";
import { DisplaySettingsMenu } from "./display-settings";

export function Filter({ className }: { className?: string }) {
  const tagsQuery = useQuery(orpc.tag.options.queryOptions());

  const search = useSearch({ strict: false });

  const navigate = useNavigate();

  const searchData = PostSchemas.list.request.safeParse(search);
  const filterData = PostSchemas.filter.safeParse(search);

  if (!searchData.success) {
    throw new Error("Invalid search data");
  }

  const hasData = containsData(filterData.data);

  const form = useAppForm({
    defaultValues: {
      ...searchData.data,
      sortBy: searchData.data.sortBy ?? "addedAt",
      sortOrder: searchData.data.sortOrder ?? "desc",
      rangeData: {
        from: searchData.data.from,
        to: searchData.data.to,
      },
    },
    listeners: {
      onChange({ formApi }) {
        const { rangeData, ...rest } = formApi.state.values;
        navigate({
          to: ".",
          search: (prev: Record<string, unknown>) => ({ ...prev, ...rest, ...rangeData, page: 1 }),
        });
      },
      onChangeDebounceMs: 500,
    },
  });

  const clearFilter = () => {
    navigate({ to: ".", search: undefined });
    form.reset(undefined);
  };

  useEffect(() => {
    form.reset({
      ...searchData.data,
      sortBy: searchData.data.sortBy ?? "addedAt",
      sortOrder: searchData.data.sortOrder ?? "desc",
      rangeData: {
        from: searchData.data.from,
        to: searchData.data.to,
      },
    });
  }, [searchData, form.reset]);

  return (
    <div
      className={cn(
        "flex w-full items-center gap-3 px-3 py-4 transition-all duration-300",
        className,
      )}
    >
      <div className="no-scrollbar flex flex-1 items-center gap-3">
        <DisplaySettingsMenu />

        <form.AppField name="username">
          {(field) => (
            <field.Input
              placeholder="Search username..."
              className="bg-background/50 transition-colors focus:bg-background"
              classNames={{ wrapper: "w-64 shrink-0" }}
            />
          )}
        </form.AppField>

        <form.AppField name="type">
          {(field) => (
            <field.Select
              placeholder="All Types"
              className="bg-background/50"
              classNames={{ wrapper: "w-36 shrink-0" }}
              options={[
                { label: "Photo", value: "Photo" },
                { label: "Video", value: "Video" },
                { label: "IGTV", value: "IGTV" },
                { label: "Reel", value: "Reel" },
                { label: "Carousel", value: "Carousel" },
              ]}
            />
          )}
        </form.AppField>

        <form.AppField name="tagIds">
          {(field) => (
            <field.MultiSelect
              placeholder="Tags"
              className="w-64 bg-background/50"
              options={tagsQuery.data}
              classNames={{ content: "h-auto min-h-0 max-h-164" }}
            />
          )}
        </form.AppField>

        <form.AppField name="rangeData">
          {(field) => (
            <field.DateRange placeholder="Date Range" classNames={{ wrapper: "w-60 shrink-0" }} />
          )}
        </form.AppField>

        <form.AppField name="sortBy">
          {(field) => (
            <field.Select
              placeholder="Sort by"
              classNames={{ wrapper: "w-40 shrink-0" }}
              options={[
                { label: "Date added", value: "addedAt" },
                { label: "Post date", value: "publishedAt" },
                { label: "Your rating", value: "rate" },
                { label: "Likes", value: "likes" },
                { label: "Views", value: "views" },
              ]}
            />
          )}
        </form.AppField>

        <form.AppField name="sortOrder">
          {(field) => (
            <field.Tabs
              defaultValue="desc"
              options={[
                { label: "Descending", value: "desc" },
                { label: "Ascending", value: "asc" },
              ]}
            />
          )}
        </form.AppField>
      </div>

      <div className="flex items-center gap-2 border-border/40 border-l pl-2">
        <LayoutToggle />

        <Button
          variant={hasData ? "secondary" : "ghost"}
          size="sm"
          disabled={!hasData}
          onClick={clearFilter}
          className={cn(
            "transition-all",
            hasData ? "text-foreground" : "text-muted-foreground opacity-50",
          )}
        >
          Reset
        </Button>
      </div>
    </div>
  );
}
