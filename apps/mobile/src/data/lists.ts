import type { ListAnime } from "@workspace/contracts/views/anime";
import type { ListImdb } from "@workspace/contracts/views/imdb";
import type { ListPost } from "@workspace/contracts/views/post";
import type { ListYoutube } from "@workspace/contracts/views/youtube";

import { orpc } from "./api";
import type { Collection, Filters } from "./types";

const paging = {
  initialPageParam: 1,
  getNextPageParam: (last: { page: number; hasNextPage: boolean }) =>
    last.hasNextPage ? last.page + 1 : undefined,
};
const perPage = 60;

/** Where a post grid gets its posts from, so the detail screen can swipe through the same list. */
export type PostSource = "feed" | `${"collection" | "tag" | "profile"}:${string}`;

type PostInput = Partial<ListPost>;

export function postInput(
  source: PostSource,
  filters: Filters,
  collections: Collection[],
): PostInput {
  const pathOf = (id: string | null) => collections.find((entry) => entry.id === id)?.path;

  if (source !== "feed") {
    const [kind, id] = source.split(":");
    if (kind === "collection") return { collectionPath: pathOf(id) };
    return kind === "tag" ? { tagIds: [id] } : { creatorId: id };
  }

  const { platform, collectionId, sort, order, type, tagIds, creator, range } = filters;
  return {
    platform: platform === "all" ? undefined : platform,
    collectionPath: pathOf(collectionId),
    type: type ?? undefined,
    tagIds: tagIds.length > 0 ? tagIds : undefined,
    username: creator.trim() || undefined,
    from: range?.from,
    to: range?.to,
    sortBy: sort,
    sortOrder: order,
  };
}

export const postList = (input: PostInput) =>
  orpc.post.list.infiniteOptions({
    ...paging,
    input: (page: number) => ({ ...input, page, perPage }),
  });

export const profileList = (username?: string) =>
  orpc.profile.list.infiniteOptions({
    ...paging,
    input: (page: number) => ({
      username,
      page,
      perPage,
      sortBy: "postCount" as const,
      sortOrder: "desc" as const,
    }),
  });

export const titleList = (input: Pick<ListImdb, "q" | "kind" | "sortBy">) =>
  orpc.imdb.list.infiniteOptions({
    ...paging,
    input: (page: number) => ({ ...input, page, perPage }),
  });

export const animeList = (input: Pick<ListAnime, "q" | "sortBy">) =>
  orpc.anime.list.infiniteOptions({
    ...paging,
    input: (page: number) => ({ ...input, page, perPage }),
  });

export const videoList = (input: Pick<ListYoutube, "q" | "downloadStatus" | "sortBy">) =>
  orpc.youtube.list.infiniteOptions({
    ...paging,
    input: (page: number) => ({ ...input, page, perPage }),
  });
