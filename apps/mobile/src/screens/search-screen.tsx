import { ContentUnavailableView, List, Section } from "@expo/ui/swift-ui";
import { Stack } from "expo-router";
import { useState } from "react";

import { CollectionRow, ProfileRow, TagRow, WatchRow } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { countByCreator, countInCollection, countWithTag } from "@/data/queries";
import { useLibrary } from "@/data/store";

export function SearchScreen() {
  const library = useLibrary();
  const [query, setQuery] = useState("");

  const wanted = query.trim().toLowerCase();
  const matches = (...texts: string[]) =>
    wanted !== "" && texts.some((text) => text.toLowerCase().includes(wanted));

  const collections = library.collections.filter((entry) => matches(entry.label));
  const tags = library.tags.filter((tag) => matches(tag.id));
  const profiles = library.profiles.filter((profile) => matches(profile.name, profile.username));
  const watch = library.watch.filter((item) =>
    matches(item.name, item.kind === "video" ? item.channel : ""),
  );
  const isEmpty = [collections, tags, profiles, watch].every((group) => group.length === 0);

  return (
    <>
      <SwiftScreen>
        {isEmpty ? (
          <ContentUnavailableView
            systemImage="magnifyingglass"
            title={wanted ? `No results for “${query.trim()}”` : "Search your library"}
            description={
              wanted
                ? "Check the spelling or try a shorter word."
                : "Find collections, tags, profiles, movies and videos."
            }
          />
        ) : (
          <List>
            {collections.length > 0 && (
              <Section title="Collections">
                {collections.map((entry) => (
                  <CollectionRow
                    key={entry.id}
                    collection={{ ...entry, level: 0 }}
                    count={countInCollection(library, entry.id)}
                  />
                ))}
              </Section>
            )}
            {tags.length > 0 && (
              <Section title="Tags">
                {tags.map((tag) => (
                  <TagRow key={tag.id} tag={tag} count={countWithTag(library, tag.id)} />
                ))}
              </Section>
            )}
            {profiles.length > 0 && (
              <Section title="Profiles">
                {profiles.map((profile) => (
                  <ProfileRow
                    key={profile.id}
                    profile={profile}
                    count={countByCreator(library, profile.id)}
                  />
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
