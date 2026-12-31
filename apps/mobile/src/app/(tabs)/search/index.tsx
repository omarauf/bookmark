import { ContentUnavailableView, List, Section } from "@expo/ui/swift-ui";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useState } from "react";

import { LoadState } from "@/components/load-state";
import { CollectionRow, ProfileRow, TagRow, WatchRow } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { useCollections } from "@/data/collections";
import { animeList, profileList, titleList, videoList } from "@/data/lists";
import { useTags } from "@/data/tags";
import { useDebounced } from "@/hooks/use-debounced";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();
  const settled = useDebounced(wanted);
  const options = { enabled: settled !== "" };

  const allCollections = useCollections();
  const allTags = useTags();
  const profileQuery = useInfiniteQuery({ ...profileList(settled), ...options });
  const titleQuery = useInfiniteQuery({ ...titleList({ q: settled }), ...options });
  const animeQuery = useInfiniteQuery({ ...animeList({ q: settled }), ...options });
  const videoQuery = useInfiniteQuery({ ...videoList({ q: settled }), ...options });

  const matches = (text: string) => wanted !== "" && text.toLowerCase().includes(wanted);
  const collections = allCollections.collections.filter((entry) => matches(entry.label));
  const tags = allTags.tags.filter((tag) => matches(tag.name));
  const profiles = wanted ? firstOf(profileQuery) : [];
  const watch = wanted
    ? [...firstOf(titleQuery), ...firstOf(animeQuery), ...firstOf(videoQuery)]
    : [];
  const isEmpty = [collections, tags, profiles, watch].every((group) => group.length === 0);

  const queries = [profileQuery, titleQuery, animeQuery, videoQuery];
  const state = {
    isPending: wanted !== "" && (wanted !== settled || queries.some((entry) => entry.isPending)),
    error: (wanted && queries.find((entry) => entry.error)?.error) || null,
    refetch: () => queries.forEach((entry) => void entry.refetch()),
  };

  return (
    <>
      <SwiftScreen>
        {isEmpty ? (
          <LoadState
            query={state}
            empty={
              <ContentUnavailableView
                systemImage="magnifyingglass"
                title={wanted ? `No results for “${query.trim()}”` : "Search your library"}
                description={
                  wanted
                    ? "Check the spelling or try a shorter word."
                    : "Find collections, tags, profiles, movies and videos."
                }
              />
            }
          />
        ) : (
          <List>
            {collections.length > 0 && (
              <Section title="Collections">
                {collections.map((entry) => (
                  <CollectionRow key={entry.id} collection={entry} isNested={false} />
                ))}
              </Section>
            )}
            {tags.length > 0 && (
              <Section title="Tags">
                {tags.map((tag) => (
                  <TagRow key={tag.id} tag={tag} />
                ))}
              </Section>
            )}
            {profiles.length > 0 && (
              <Section title="Profiles">
                {profiles.map((profile) => (
                  <ProfileRow key={profile.id} profile={profile} />
                ))}
              </Section>
            )}
            {watch.length > 0 && (
              <Section title="Watch">
                {watch.map((item) => (
                  <WatchRow key={item.id} item={item} />
                ))}
              </Section>
            )}
          </List>
        )}
      </SwiftScreen>
      <Stack.SearchBar
        placeholder="Collections, tags, profiles, watch"
        onChangeText={({ nativeEvent }) => setQuery(nativeEvent.text)}
        onCancelButtonPress={() => setQuery("")}
      />
    </>
  );
}

/** The best matches are enough here, so later pages are never asked for. */
const firstOf = <T,>({ data }: { data?: { pages: { items: T[] }[] } }) =>
  data?.pages[0].items.slice(0, 20) ?? [];
