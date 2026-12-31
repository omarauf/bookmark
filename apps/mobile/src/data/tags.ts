import { useMutation, useQuery } from "@tanstack/react-query";

import { client, orpc, queryClient } from "./api";
import { palette } from "./collections";
import { dropTagFilter } from "./store";

export type Tag = Awaited<ReturnType<typeof client.tag.list>>[number];

const none: Tag[] = [];

export function useTags() {
  const query = useQuery(orpc.tag.list.queryOptions());
  return { query, tags: query.data ?? none };
}

/** The form the server stores a name in. */
export const tagName = (text: string) => text.trim().toLowerCase().replace(/\s+/g, "-");

export const useCreateTag = () =>
  useMutation({
    /** Gives back the new tag. The server does not return it, so it is read from the fresh list. */
    mutationFn: async (name: string) => {
      const count = queryClient.getQueryData(orpc.tag.list.queryKey())?.length ?? 0;
      await client.tag.create({ name, color: palette[count % palette.length] });
      const tags = await queryClient.fetchQuery({ ...orpc.tag.list.queryOptions(), staleTime: 0 });
      return tags.find((tag) => tag.name === tagName(name));
    },
  });
