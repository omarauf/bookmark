import { useMutation } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

import { orpc, queryClient } from "./api";
import type { LibraryItem, Marks } from "./types";

type Pages = { pages: { items: LibraryItem[] }[] };

const itemKeys = [
  orpc.post.key(),
  orpc.profile.key(),
  orpc.imdb.key(),
  orpc.anime.key(),
  orpc.youtube.key(),
];

const isPages = (data: unknown): data is Pages =>
  typeof data === "object" && data !== null && "pages" in data;
const isItem = (data: unknown): data is LibraryItem =>
  typeof data === "object" && data !== null && "externalId" in data;

function findItem(id: string) {
  for (const queryKey of itemKeys) {
    for (const [, data] of queryClient.getQueriesData<unknown>({ queryKey })) {
      if (isItem(data) && data.id === id) return data;
      if (!isPages(data)) continue;
      for (const page of data.pages) {
        const item = page.items.find((entry) => entry.id === id);
        if (item) return item;
      }
    }
  }
}

const subscribe = (listener: () => void) => queryClient.getQueryCache().subscribe(listener);

/** An item some list has already loaded. The server has no way to fetch any item by id. */
export const useItem = (id: string) => useSyncExternalStore(subscribe, () => findItem(id));

export const marksOf = (item: LibraryItem): Marks => ({
  favorite: item.favorite ?? false,
  rate: item.rate ?? 0,
  note: item.note ?? "",
  tagIds: item.tagIds,
  collectionIds: item.collectionIds,
});

/** Changes the item wherever it is loaded, without refetching: a refetch could move it in its list. */
function patchItem(id: string, marks: Marks) {
  const patch = (item: LibraryItem) => (item.id === id ? { ...item, ...marks } : item);
  for (const queryKey of itemKeys) {
    queryClient.setQueriesData<unknown>({ queryKey }, (data: unknown) => {
      if (isItem(data)) return patch(data);
      if (!isPages(data) || !findItemIn(data, id)) return data;
      return {
        ...data,
        pages: data.pages.map((page) => ({ ...page, items: page.items.map(patch) })),
      };
    });
  }
}

const findItemIn = (data: Pages, id: string) =>
  data.pages.some((page) => page.items.some((item) => item.id === id));

export function useUpdateItem() {
  const { mutate } = useMutation(
    orpc.item.update.mutationOptions({
      onSettled: () =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: orpc.tag.key() }),
          queryClient.invalidateQueries({ queryKey: orpc.collection.key() }),
        ]),
    }),
  );

  // The server replaces tags and collections as a whole, so every save sends all the marks.
  return (item: LibraryItem, change: Partial<Marks>) => {
    const before = marksOf(item);
    const marks = { ...before, ...change };
    patchItem(item.id, marks);
    mutate({ id: item.id, ...marks }, { onError: () => patchItem(item.id, before) });
  };
}
