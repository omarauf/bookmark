import type { Post, PostPlatform, WatchItem } from "./types";

export const platformNames: Record<PostPlatform, string> = {
  instagram: "Instagram",
  twitter: "Twitter",
  tiktok: "TikTok",
};

export const platformName = (platform: string) =>
  platform in platformNames ? platformNames[platform as PostPlatform] : platform;

export function formatCount(value: number) {
  const [scaled, unit] =
    value >= 1_000_000
      ? [value / 1_000_000, "M"]
      : value >= 1_000
        ? [value / 1_000, "K"]
        : [value, ""];
  return `${scaled >= 100 || unit === "" ? Math.round(scaled) : Number(scaled.toFixed(1))}${unit}`;
}

export function formatDuration(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const rest = String(whole % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`;
}

export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

export function postStats(post: Post) {
  const stats: [string, number | undefined][] =
    post.platform === "twitter"
      ? [
          ["Replies", post.replies],
          ["Reposts", post.retweets],
          ["Likes", post.likes],
          ["Views", post.views],
        ]
      : post.platform === "tiktok"
        ? [
            ["plays", post.plays],
            ["likes", post.likes],
            ["comments", post.comments],
          ]
        : [
            ["likes", post.likes],
            ["comments", post.comments],
            ["plays", post.plays ?? post.views],
          ];
  return stats.flatMap(([label, value]) => (value === undefined ? [] : { label, value }));
}

export function postMusic(post: Post) {
  if (post.platform === "tiktok" && post.music) {
    return [post.music.title, post.music.authorName].filter(Boolean).join(" · ");
  }
  if (post.platform === "instagram" && post.music && !post.music.original) {
    return `${post.music.title} · ${post.music.artist}`;
  }
}

export function watchSubtitle(item: WatchItem) {
  if (item.kind === "video") return `YouTube · ${item.channelTitle}`;
  if (item.kind === "anime") return parts(item.startSeasonYear, animeFormat(item.mediaType));
  return parts(item.year, item.kind === "tv" ? "TV series" : "Movie");
}

/** MyAnimeList writes these as `tv`, `ova` or `tv_special`. */
export const animeFormat = (mediaType?: string) =>
  mediaType && mediaType.length <= 3 ? mediaType.toUpperCase() : readable(mediaType);

export const readable = (value?: string) =>
  value && value[0].toUpperCase() + value.slice(1).replaceAll("_", " ");

export const parts = (...values: (string | number | undefined)[]) =>
  values.filter(Boolean).join(" · ");
