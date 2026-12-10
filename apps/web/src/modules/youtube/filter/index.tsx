import type { ListYoutube } from "@workspace/contracts/views/youtube";
import { Search } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useAppForm } from "@/components/form";
import { cn } from "@/lib/utils";
import { SyncButton } from "../components/sync";
import { AddYoutubeVideoDialog } from "../dialogs/add-video";
import { youtubeRoute } from "../queries";

const downloadOptions = [
  { value: "both", label: "Both" },
  { value: "downloaded", label: "Downloaded" },
  { value: "not_downloaded", label: "Not downloaded" },
];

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
  const { q, downloadStatus, sortBy } = youtubeRoute.useSearch();
  const navigate = youtubeRoute.useNavigate();

  const filterValues = useMemo(
    () => ({
      q,
      downloadStatus: downloadStatus ?? ("both" as const),
      sortBy: sortBy ?? ("addedAt" as const),
    }),
    [q, downloadStatus, sortBy],
  );

  const form = useAppForm({
    defaultValues: filterValues,
    listeners: {
      onChangeDebounceMs: 500,
      onChange({ formApi }) {
        if (formApi.state.isDefaultValue) return;

        const values = formApi.state.values;
        void navigate({
          search: (previous) => ({
            ...previous,
            q: values.q,
            downloadStatus: values.downloadStatus === "both" ? undefined : values.downloadStatus,
            sortBy: values.sortBy === "addedAt" ? undefined : values.sortBy,
            page: 1,
          }),
        });
      },
    },
  });

  useEffect(() => form.reset(filterValues), [filterValues, form.reset]);

  return (
    <div
      className={cn("flex flex-wrap items-center gap-3 border-border/50 border-b pb-3", className)}
    >
      <form.AppField name="q">
        {(field) => (
          <field.Input
            placeholder="Search youtube..."
            icon={Search}
            clearOnEmpty
            classNames={{ wrapper: "w-64" }}
          />
        )}
      </form.AppField>

      <form.AppField name="downloadStatus">
        {(field) => <field.Tabs options={downloadOptions} />}
      </form.AppField>

      <form.AppField name="sortBy">
        {(field) => <field.Select options={sortOptions} />}
      </form.AppField>

      <div className="ml-auto flex items-center gap-2">
        <AddYoutubeVideoDialog />
        <SyncButton />
      </div>
    </div>
  );
}
