import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useAppForm } from "@/components/form";
import { Button } from "@/components/ui/button";
import { orpc } from "@/integrations/orpc";
import { cn } from "@/lib/utils";
import { SyncButton } from "../components/sync";
import { ImdbTotalNumber } from "../components/total-number";
import { AddImdbTitleDialog } from "../dialogs/add-title";

export function ImdbFilter({ className }: { className?: string }) {
  const search = useSearch({ from: "/_authenticated/imdb/" });
  const navigate = useNavigate({ from: "/imdb/" });
  const genres = useQuery(orpc.imdb.genres.queryOptions());
  const { q, kind, genre, sortBy, minRating, year } = search;
  const filterValues = useMemo(
    () => ({ q, kind: kind ?? ("all" as const), genre, sortBy: sortBy ?? "addedAt", minRating }),
    [q, kind, genre, sortBy, minRating],
  );

  const form = useAppForm({
    defaultValues: filterValues,
    listeners: {
      onChange({ formApi }) {
        if (formApi.state.isDefaultValue) return;
        const values = formApi.state.values;
        void navigate({
          search: (prev) => ({
            ...prev,
            q: values.q,
            kind: values.kind === "movie" || values.kind === "tv" ? values.kind : undefined,
            genre: values.genre,
            sortBy: values.sortBy === "addedAt" ? undefined : values.sortBy,
            minRating: Number.isFinite(values.minRating) ? values.minRating : undefined,
            page: 1,
          }),
        });
      },
      onChangeDebounceMs: 500,
    },
  });

  useEffect(() => form.reset(filterValues), [filterValues, form.reset]);
  const hasFilters = Boolean(
    q?.trim() ||
      kind ||
      genre ||
      year !== undefined ||
      minRating !== undefined ||
      (sortBy && sortBy !== "addedAt"),
  );

  return (
    <div
      className={cn("flex flex-wrap items-center gap-3 border-border/50 border-b pb-3", className)}
    >
      <form.AppField name="q">
        {(field) => (
          <field.Input
            placeholder="Search titles..."
            classNames={{ wrapper: "w-48" }}
            icon={Search}
            clearOnEmpty
          />
        )}
      </form.AppField>

      <form.AppField name="kind">
        {(field) => (
          <field.ToggleGroup
            variant="outline"
            size="sm"
            defaultValue="all"
            options={[
              { label: "All", value: "all" },
              { label: "Movies", value: "movie" },
              { label: "TV", value: "tv" },
            ]}
          />
        )}
      </form.AppField>

      <form.AppField name="genre">
        {(field) => (
          <field.Select
            size="sm"
            placeholder="Genre"
            classNames={{ wrapper: "w-28" }}
            options={genres.data?.map((name) => ({ label: name, value: name }))}
          />
        )}
      </form.AppField>

      <form.AppField name="sortBy">
        {(field) => (
          <field.Select
            size="sm"
            placeholder="Sort by"
            classNames={{ wrapper: "w-36" }}
            options={[
              { label: "Recently added", value: "addedAt" },
              { label: "Rating", value: "rating" },
              { label: "Year", value: "year" },
            ]}
          />
        )}
      </form.AppField>

      <form.AppField name="minRating">
        {(field) => (
          <field.Number
            placeholder="Min rating"
            min={0}
            max={10}
            step={0.1}
            classNames={{ wrapper: "w-28" }}
          />
        )}
      </form.AppField>

      <ImdbTotalNumber />

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          disabled={!hasFilters}
          onClick={() => void navigate({ search: { page: 1 } })}
        >
          Reset
        </Button>
        <AddImdbTitleDialog />
        <SyncButton />
      </div>
    </div>
  );
}
