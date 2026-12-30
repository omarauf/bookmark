export type Platform = "instagram" | "twitter" | "tiktok";
export type PostType = "photo" | "video" | "reel" | "carousel" | "text";
export type Scene =
  | "desert"
  | "sea"
  | "city"
  | "plate"
  | "plant"
  | "arches"
  | "portrait"
  | "desk"
  | "mountains"
  | "sunset"
  | "coffee"
  | "forest";

export type Post = {
  id: string;
  platform: Platform;
  type: PostType;
  creatorId: string;
  caption: string;
  scenes: Scene[];
  /** Seconds. Set for videos and reels only. */
  duration?: number;
  location?: string;
  music?: string;
  quote?: { creatorId: string; text: string; scene: Scene };
  stats: { label: string; value: number }[];
  publishedAt: string;
  addedAt: string;
};

export type Profile = {
  id: string;
  name: string;
  username: string;
  platform: Platform;
  avatar: Scene;
  taggedCount: number;
};

type WatchBase = { id: string; name: string; scene: Scene; addedAt: string };

export type Title = WatchBase & {
  kind: "movie" | "tv" | "anime";
  released: string;
  format: string;
  rating?: number;
  votes?: number;
  details?: string;
  plot?: string;
  genres: string[];
  credits: { label: string; value: string }[];
};

export type Video = WatchBase & {
  kind: "video";
  channel: string;
  duration: number;
  views: number;
  likes: number;
  comments: number;
  publishedAt: string;
  description: string;
  downloaded: boolean;
};

export type WatchItem = Title | Video;

export type Tag = { id: string; color: string };
export type Collection = { id: string; label: string; color: string; parentId: string | null };

/** What you add to an item yourself. Posts, profiles and watch items all share it, keyed by item id. */
export type Marks = {
  favorite: boolean;
  /** 0 means not rated, otherwise 1 to 10. */
  rate: number;
  note: string;
  tagIds: string[];
  collectionIds: string[];
};

export type Filters = {
  platform: Platform | "all";
  collectionId: string | null;
  sort: "added" | "published" | "rating";
  order: "newest" | "oldest";
  types: PostType[];
  tagIds: string[];
  creatorId: string | null;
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
