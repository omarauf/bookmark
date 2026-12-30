import { useSyncExternalStore } from "react";
import { Appearance } from "react-native";

import * as sample from "./sample";
import type {
  Collection,
  Display,
  Filters,
  Marks,
  Post,
  Profile,
  Settings,
  Tag,
  WatchItem,
} from "./types";

export type State = {
  signedIn: boolean;
  posts: Post[];
  profiles: Profile[];
  watch: WatchItem[];
  tags: Tag[];
  collections: Collection[];
  marks: Record<string, Marks>;
  filters: Filters;
  display: Display;
  settings: Settings;
};

export const palette = [
  "#0891b2",
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#ca8a04",
  "#16a34a",
  "#64748b",
];

export const defaultFilters: Filters = {
  platform: "all",
  collectionId: null,
  sort: "added",
  order: "newest",
  types: [],
  tagIds: [],
  creatorId: null,
  range: null,
};

const noMarks: Marks = { favorite: false, rate: 0, note: "", tagIds: [], collectionIds: [] };

// In-memory stand-in for the API. Everything resets when the app reloads.
let state: State = {
  signedIn: true,
  posts: sample.posts,
  profiles: sample.profiles,
  watch: [...sample.titles, ...sample.videos],
  tags: sample.tags,
  collections: sample.collections,
  marks: sample.sampleMarks,
  filters: defaultFilters,
  display: { size: "M", shape: "square", fit: "cover", details: false },
  settings: { appearance: "system", autoplay: true, muted: true },
};

const listeners = new Set<() => void>();
let nextId = 1;

function update(patch: Partial<State>) {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const useLibrary = () => useSyncExternalStore(subscribe, () => state);

export const marksOf = (marks: State["marks"], id: string) => marks[id] ?? noMarks;

export const setSignedIn = (signedIn: boolean) => update({ signedIn });

export const setFilters = (patch: Partial<Filters>) =>
  update({ filters: { ...state.filters, ...patch } });

/** Keeps the platform and collection: those are chosen on the Posts screen, not in the filter sheet. */
export const resetSheetFilters = () => {
  const { platform, collectionId } = state.filters;
  update({ filters: { ...defaultFilters, platform, collectionId } });
};

export const setDisplay = (patch: Partial<Display>) =>
  update({ display: { ...state.display, ...patch } });

export function setSettings(patch: Partial<Settings>) {
  update({ settings: { ...state.settings, ...patch } });
  if (patch.appearance) {
    Appearance.setColorScheme(patch.appearance === "system" ? "auto" : patch.appearance);
  }
}

export const setMarks = (id: string, patch: Partial<Marks>) =>
  update({ marks: { ...state.marks, [id]: { ...marksOf(state.marks, id), ...patch } } });

export const toggled = <T>(list: T[], value: T) =>
  list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];

export function addTag(name: string) {
  const id = name.trim().toLowerCase().replace(/\s+/g, "-");
  if (id && !state.tags.some((tag) => tag.id === id)) {
    update({ tags: [...state.tags, { id, color: palette[state.tags.length % palette.length] }] });
  }
  return id;
}

const mapMarks = (change: (marks: Marks) => Marks) =>
  Object.fromEntries(Object.entries(state.marks).map(([id, marks]) => [id, change(marks)]));

export const deleteTag = (id: string) =>
  update({
    tags: state.tags.filter((tag) => tag.id !== id),
    marks: mapMarks((marks) => ({ ...marks, tagIds: marks.tagIds.filter((tag) => tag !== id) })),
    filters: { ...state.filters, tagIds: state.filters.tagIds.filter((tag) => tag !== id) },
  });

export function saveCollection(draft: Omit<Collection, "id"> & { id?: string }) {
  const { id } = draft;
  update({
    collections: id
      ? state.collections.map((entry) => (entry.id === id ? { ...draft, id } : entry))
      : [...state.collections, { ...draft, id: `collection-${nextId++}` }],
  });
}

/** Subcollections move up one level. Items go to `moveTo`, or stay unfiled when it is null. */
export function deleteCollection(id: string, moveTo: string | null) {
  const parentId = state.collections.find((entry) => entry.id === id)?.parentId ?? null;
  update({
    collections: state.collections
      .filter((entry) => entry.id !== id)
      .map((entry) => (entry.parentId === id ? { ...entry, parentId } : entry)),
    marks: mapMarks((marks) => {
      if (!marks.collectionIds.includes(id)) return marks;
      const rest = marks.collectionIds.filter((entry) => entry !== id && entry !== moveTo);
      return { ...marks, collectionIds: moveTo ? [...rest, moveTo] : rest };
    }),
    filters:
      state.filters.collectionId === id
        ? { ...state.filters, collectionId: null }
        : state.filters,
  });
}

export const removePost = (id: string) =>
  update({ posts: state.posts.filter((post) => post.id !== id) });

export function addWatchItem(kind: "movie" | "anime" | "video", name: string) {
  const base = {
    id: `added-${nextId++}`,
    name,
    scene: "coffee" as const,
    addedAt: new Date().toISOString(),
  };
  const item: WatchItem =
    kind === "video"
      ? {
          ...base,
          kind,
          channel: "Unknown channel",
          duration: 0,
          views: 0,
          likes: 0,
          comments: 0,
          publishedAt: base.addedAt,
          description: "",
          downloaded: false,
        }
      : {
          ...base,
          kind,
          released: String(new Date().getFullYear()),
          format: "Movie",
          genres: [],
          credits: [],
        };
  update({ watch: [item, ...state.watch] });
}

export const markDownloaded = (id: string) =>
  update({
    watch: state.watch.map((item) =>
      item.id === id && item.kind === "video" ? { ...item, downloaded: true } : item,
    ),
  });
