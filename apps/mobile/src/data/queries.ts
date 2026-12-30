import { marksOf, type State } from "./store";
import type { Collection, Post } from "./types";

/** Where a post grid gets its posts from, so the detail screen can swipe through the same list. */
export type PostSource = "feed" | `${"collection" | "tag" | "profile"}:${string}`;

export type CollectionNode = Collection & { level: number };

export function collectionTree(
  collections: Collection[],
  parentId: string | null = null,
  level = 0,
): CollectionNode[] {
  return collections
    .filter((entry) => entry.parentId === parentId)
    .flatMap((entry) => [
      { ...entry, level },
      ...collectionTree(collections, entry.id, level + 1),
    ]);
}

/** The collection itself and everything nested inside it. */
export const collectionBranch = (collections: Collection[], id: string) => [
  id,
  ...collectionTree(collections, id).map((entry) => entry.id),
];

export function isInCollection({ marks, collections }: State, itemId: string, id: string) {
  const branch = collectionBranch(collections, id);
  return marksOf(marks, itemId).collectionIds.some((entry) => branch.includes(entry));
}

const allItems = (state: State) => [...state.posts, ...state.watch, ...state.profiles];

export const countInCollection = (state: State, id: string) =>
  allItems(state).filter((item) => isInCollection(state, item.id, id)).length;

export const countWithTag = (state: State, id: string) =>
  allItems(state).filter((item) => marksOf(state.marks, item.id).tagIds.includes(id)).length;

export const countByCreator = (state: State, id: string) =>
  state.posts.filter((post) => post.creatorId === id).length;

function feedPosts(state: State): Post[] {
  const { platform, collectionId, sort, order, types, tagIds, creatorId, range } = state.filters;
  const direction = order === "newest" ? -1 : 1;
  const sortKey = (post: Post) =>
    sort === "rating"
      ? marksOf(state.marks, post.id).rate
      : new Date(sort === "added" ? post.addedAt : post.publishedAt).getTime();

  return state.posts
    .filter(
      (post) =>
        (platform === "all" || post.platform === platform) &&
        (!collectionId || isInCollection(state, post.id, collectionId)) &&
        (types.length === 0 || types.includes(post.type)) &&
        tagIds.every((id) => marksOf(state.marks, post.id).tagIds.includes(id)) &&
        (!creatorId || post.creatorId === creatorId) &&
        (!range ||
          (post.publishedAt.slice(0, 10) >= range.from &&
            post.publishedAt.slice(0, 10) <= range.to)),
    )
    .sort((a, b) => (sortKey(a) - sortKey(b)) * direction);
}

export function postsFrom(state: State, source: PostSource): Post[] {
  if (source === "feed") return feedPosts(state);
  const [kind, id] = source.split(":");
  return state.posts.filter((post) => {
    if (kind === "collection") return isInCollection(state, post.id, id);
    if (kind === "tag") return marksOf(state.marks, post.id).tagIds.includes(id);
    return post.creatorId === id;
  });
}

/** Movies, videos and profiles that sit next to the posts in a collection or tag. */
export const otherItemsFrom = (state: State, kind: "collection" | "tag", id: string) =>
  [...state.watch, ...state.profiles].filter((item) =>
    kind === "collection"
      ? isInCollection(state, item.id, id)
      : marksOf(state.marks, item.id).tagIds.includes(id),
  );
