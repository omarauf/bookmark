import type { Platform, WatchItem } from "./types";

export const platformNames: Record<Platform, string> = {
  instagram: "Instagram",
  twitter: "Twitter",
  tiktok: "TikTok",
};

export function formatCount(value: number) {
  const [scaled, unit] =
    value >= 1_000_000 ? [value / 1_000_000, "M"] : value >= 1_000 ? [value / 1_000, "K"] : [value, ""];
  return `${scaled >= 100 || unit === "" ? Math.round(scaled) : Number(scaled.toFixed(1))}${unit}`;
}

export const formatDuration = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

export const watchSubtitle = (item: WatchItem) =>
  item.kind === "video" ? `YouTube · ${item.channel}` : `${item.released} · ${item.format}`;
