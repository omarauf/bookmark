import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type AiTagFilter,
  AiTagFilterSchema,
  AiTagModelEnum,
  AiTagSettingsSchema,
} from "@workspace/contracts/ai-tagger";
import { KindEnum, PlatformEnum } from "@workspace/contracts/platform";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAppForm } from "@/components/form";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { orpc } from "@/integrations/orpc";
import { Main } from "@/layout/main";
import { getError } from "@/utils/error";
import { RunsTable } from "./runs-table";

const toOptions = <T extends string>(values: readonly T[]) =>
  values.map((value) => ({ value, label: value }));

const defaultValues = {
  filter: AiTagFilterSchema.parse({}),
  range: { from: undefined as string | undefined, to: undefined as string | undefined },
  settings: AiTagSettingsSchema.parse({}),
};

/** Settings on the left, live preview of the matching items and the run history on the right. */
export function AiTaggerPage() {
  const queryClient = useQueryClient();
  const tagsQuery = useQuery(orpc.tag.options.queryOptions());
  const collectionsQuery = useQuery(orpc.collection.options.queryOptions());
  const startMutation = useMutation(orpc.aiTagger.start.mutationOptions());

  const form = useAppForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      try {
        const { total } = await startMutation.mutateAsync({
          filter: toFilter(value),
          settings: value.settings,
        });
        toast.success(`Queued ${total} items`);
        await queryClient.invalidateQueries({ queryKey: orpc.aiTagger.key() });
      } catch (error) {
        toast.error(getError(error, "Failed to start run"));
      }
    },
  });

  const values = useStore(form.store, (s) => s.values);
  const filter = useDebounced(toFilter(values), 400);
  const count = values.settings.count || 1;

  const countQuery = useQuery(orpc.aiTagger.count.queryOptions({ input: { filter } }));
  const total = countQuery.data?.total;

  return (
    <Main
      layout="fixed"
      className="min-h-0 min-w-0 flex-col p-0 md:flex-row"
      headerClassName="border-b"
      breadcrumbs={[{ label: "AI tagger", value: "/ai-tagger" }]}
    >
      <aside className="flex min-h-0 shrink-0 flex-col border-b md:w-80 md:border-r md:border-b-0">
        <form
          className="flex min-h-0 flex-col gap-3 overflow-y-auto p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
        >
          <h2 className="font-medium text-sm">Items</h2>
          <div className="grid grid-cols-2 gap-3">
            <form.AppField name="filter.platforms">
              {(field) => (
                <field.MultiSelect
                  label="Platform"
                  placeholder="Any"
                  options={toOptions(PlatformEnum.options)}
                />
              )}
            </form.AppField>
            <form.AppField name="filter.kinds">
              {(field) => (
                <field.MultiSelect
                  label="Kind"
                  placeholder="Kind"
                  options={toOptions(KindEnum.options)}
                />
              )}
            </form.AppField>
          </div>
          <form.AppField name="filter.collectionIds">
            {(field) => (
              <field.MultiSelect
                label="Collection"
                placeholder="Any"
                options={collectionsQuery.data}
              />
            )}
          </form.AppField>
          <form.AppField name="filter.tagIds">
            {(field) => (
              <field.MultiSelect label="Tags" placeholder="Any" options={tagsQuery.data} />
            )}
          </form.AppField>
          <form.AppField name="range">
            {(field) => <field.DateRange label="Published" placeholder="Any date" />}
          </form.AppField>
          <div className="grid grid-cols-2 gap-3">
            <form.AppField name="filter.sortBy">
              {(field) => (
                <field.Select
                  label="Sort"
                  options={[
                    { label: "Added", value: "addedAt" },
                    { label: "Published", value: "publishedAt" },
                    { label: "Rating", value: "rate" },
                    { label: "Likes", value: "likes" },
                    { label: "Views", value: "views" },
                  ]}
                />
              )}
            </form.AppField>
            <form.AppField name="filter.sortOrder">
              {(field) => (
                <field.Select
                  label="Order"
                  options={[
                    { label: "Newest", value: "desc" },
                    { label: "Oldest", value: "asc" },
                  ]}
                />
              )}
            </form.AppField>
          </div>
          <form.AppField name="filter.skipAiTagged">
            {(field) => <field.Checkbox label="Skip items already AI tagged" />}
          </form.AppField>
          <form.AppField name="filter.untaggedOnly">
            {(field) => <field.Checkbox label="Only items with no tags" />}
          </form.AppField>

          <h2 className="mt-2 font-medium text-sm">Run</h2>
          <div className="grid grid-cols-2 gap-3">
            <form.AppField name="settings.count">
              {(field) => <field.Number label="Count" min={1} max={1000} />}
            </form.AppField>
            <form.AppField name="settings.model">
              {(field) => (
                <field.Select label="Model" options={toOptions(AiTagModelEnum.options)} />
              )}
            </form.AppField>
            <form.AppField name="settings.maxNewTags">
              {(field) => <field.Number label="Max new tags" min={0} max={100} />}
            </form.AppField>
            <form.AppField name="settings.maxNewCollections">
              {(field) => <field.Number label="Max new collections" min={0} max={20} />}
            </form.AppField>
          </div>
          <form.AppField name="settings.instructions">
            {(field) => (
              <field.Textarea
                label="Extra instructions"
                placeholder="Prefer cuisine tags for food posts"
              />
            )}
          </form.AppField>

          <div className="flex items-center gap-2 pt-1">
            <span className="text-muted-foreground text-xs tabular-nums">
              {total === undefined ? "..." : `${Math.min(total, count)} of ${total} match`}
            </span>
            <Button type="submit" className="ml-auto" disabled={!total || startMutation.isPending}>
              Start run
            </Button>
          </div>
        </form>
      </aside>

      <ScrollArea className="min-h-0 min-w-0 flex-1">
        <div className="flex flex-col gap-6 p-4">
          <RunsTable />
        </div>
      </ScrollArea>
    </Main>
  );
}

type FormValues = typeof defaultValues;

function toFilter({ filter, range }: FormValues): AiTagFilter {
  return {
    ...filter,
    from: range?.from ? new Date(range.from) : undefined,
    to: range?.to ? new Date(range.to) : undefined,
  };
}

/** Value that only updates after it stops changing for `ms`. Compared by JSON so new objects with the same content don't reset it. */
function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value);
  const key = JSON.stringify(value);

  // biome-ignore lint/correctness/useExhaustiveDependencies: key tracks value's content
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timeout);
  }, [key, ms]);

  return debounced;
}
