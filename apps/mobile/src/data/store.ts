import { useSyncExternalStore } from "react";
import { Appearance } from "react-native";

import type { Display, Filters, Settings } from "./types";

export type State = { filters: Filters; display: Display; settings: Settings };

const defaultFilters: Filters = {
  platform: "all",
  collectionId: null,
  sort: "addedAt",
  order: "desc",
  type: null,
  tagIds: [],
  creator: "",
  range: null,
};

// Choices made on this phone. Held in memory, so they reset when the app reloads.
let state: State = {
  filters: defaultFilters,
  display: { size: "M", shape: "square", fit: "cover", details: false },
  settings: { appearance: "system", autoplay: true, muted: true },
};

const listeners = new Set<() => void>();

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

export const useStore = () => useSyncExternalStore(subscribe, () => state);

export const setFilters = (patch: Partial<Filters>) =>
  update({ filters: { ...state.filters, ...patch } });

/** Keeps the platform and collection: those are chosen on the Posts screen, not in the filter sheet. */
export const resetSheetFilters = () => {
  const { platform, collectionId } = state.filters;
  update({ filters: { ...defaultFilters, platform, collectionId } });
};

export const resetFilters = () => update({ filters: defaultFilters });

export const dropTagFilter = (id: string) =>
  setFilters({ tagIds: state.filters.tagIds.filter((tagId) => tagId !== id) });

export const setDisplay = (patch: Partial<Display>) =>
  update({ display: { ...state.display, ...patch } });

export function setSettings(patch: Partial<Settings>) {
  update({ settings: { ...state.settings, ...patch } });
  if (patch.appearance) {
    Appearance.setColorScheme(patch.appearance === "system" ? "auto" : patch.appearance);
  }
}

export const toggled = <T>(list: T[], value: T) =>
  list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value];
