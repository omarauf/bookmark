import type { CollectionWithCount } from "@workspace/contracts/collection";
import type { Item } from "@workspace/contracts/item";
import type { Anime } from "@workspace/contracts/views/anime";
import type { ImdbItem } from "@workspace/contracts/views/imdb";
import type { ListPost, Post } from "@workspace/contracts/views/post";
import type { Profile } from "@workspace/contracts/views/profile";
import type { Youtube } from "@workspace/contracts/views/youtube";

export type { NormalizedMedia } from "@workspace/contracts/media";
export type { Post, Profile, Youtube };

export type PostPlatform = Post["platform"];
export type Title = ImdbItem | Anime;
export type WatchItem = Title | Youtube;
export type LibraryItem = Post | Profile | WatchItem;

export type Collection = CollectionWithCount;

/** What you add to an item yourself. Posts, profiles and watch items all share it. */
export type Marks = Required<
  Pick<Item, "favorite" | "rate" | "note" | "tagIds" | "collectionIds">
>;

export type Filters = {
  platform: PostPlatform | "all";
  collectionId: string | null;
  sort: NonNullable<ListPost["sortBy"]>;
  order: "desc" | "asc";
  type: ListPost["type"] | null;
  tagIds: string[];
  creator: string;
  range: { from: string; to: string } | null;
};

export type Display = {
  size: "S" | "M" | "L";
  shape: "wide" | "square" | "tall";
  fit: "cover" | "contain";
  details: boolean;
};

export type Settings = {
  appearance: "system" | "light" | "dark";
  autoplay: boolean;
  muted: boolean;
};
