import { useMutation, useQuery } from "@tanstack/react-query";

import { orpc, queryClient } from "./api";
import type { Collection } from "./types";

export const palette = [
  "#0891b2",
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#ca8a04",
  "#16a34a",
  "#64748b",
];

const none: Collection[] = [];

/** Parents come right before their children, so the list reads as a tree. */
export function useCollections() {
  const query = useQuery(orpc.collection.all.queryOptions());
  return { query, collections: query.data ?? none };
}

export const isInside = (collection: Collection, parent: Collection) =>
  collection.path.startsWith(`${parent.path}.`);

/** The server files an item under the deepest collections only, dropping their parents. */
export function deepestOnly(ids: string[], collections: Collection[]) {
  const chosen = collections.filter((entry) => ids.includes(entry.id));
  return chosen
    .filter((entry) => !chosen.some((other) => isInside(other, entry)))
    .map((entry) => entry.id);
}

export function useSaveCollection() {
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: orpc.collection.key() });
  const create = useMutation(orpc.collection.create.mutationOptions({ onSuccess }));
  const update = useMutation(orpc.collection.update.mutationOptions({ onSuccess }));
  return { create, update, isPending: create.isPending || update.isPending };
}

export const useDeleteCollection = () =>
  useMutation(
    orpc.collection.delete.mutationOptions({
      onSuccess: () => {
        // Its items change too, so every list is out of date. Not awaited: the screen of the
        // deleted collection has to close before the new list arrives.
        queryClient.invalidateQueries();
      },
    }),
  );
