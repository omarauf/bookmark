import { ContentUnavailableView, List, ProgressView, Section } from "@expo/ui/swift-ui";
import {
  listRowBackground,
  listRowInsets,
  onAppear,
  refreshable,
} from "@expo/ui/swift-ui/modifiers";
import { useInfiniteQuery } from "@tanstack/react-query";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import { LoadState } from "@/components/load-state";
import { CollectionRow, ProfileRow, TagRow } from "@/components/rows";
import { type Option, Segments, SwiftScreen } from "@/components/swift-host";
import { useCollections } from "@/data/collections";
import { profileList } from "@/data/lists";
import { useCreateTag, useTags } from "@/data/tags";
import { usePages } from "@/hooks/use-pages";

type Part = "collections" | "tags" | "profiles";

const parts: Option<Part>[] = [
  { value: "collections", label: "Collections" },
  { value: "tags", label: "Tags" },
  { value: "profiles", label: "Profiles" },
];

export default function LibraryScreen() {
  const [part, setPart] = useState<Part>("collections");
  const { collections, query: collectionQuery } = useCollections();
  const { tags, query: tagQuery } = useTags();
  const profileQuery = useInfiniteQuery({ ...profileList(), enabled: part === "profiles" });
  const { items: profiles } = usePages(profileQuery);
  const createTag = useCreateTag();

  const query = { collections: collectionQuery, tags: tagQuery, profiles: profileQuery }[part];
  const rows = {
    collections: collections.map((entry) => <CollectionRow key={entry.id} collection={entry} />),
    // Copy before sorting: Hermes has no toSorted.
    tags: [...tags]
      .sort((a, b) => b.count - a.count)
      .map((tag) => <TagRow key={tag.id} tag={tag} />),
    profiles: profiles.map((profile) => <ProfileRow key={profile.id} profile={profile} />),
  }[part];

  const add = () =>
    part === "tags"
      ? Alert.prompt("New tag", undefined, (name) => {
          if (name.trim()) createTag.mutate(name);
        })
      : router.push("/edit-collection");

  return (
    <>
      <SwiftScreen>
        <List
          modifiers={[
            refreshable(async () => {
              await query.refetch();
            }),
          ]}
        >
          <Section
            modifiers={[
              listRowBackground("transparent"),
              listRowInsets({ top: 0, bottom: 0, leading: 0, trailing: 0 }),
            ]}
          >
            <Segments options={parts} value={part} onChange={setPart} />
          </Section>
          <Section>
            {rows.length > 0 ? (
              rows
            ) : (
              <LoadState
                query={query}
                empty={<ContentUnavailableView title={`No ${part} yet`} systemImage="tray" />}
              />
            )}
            {part === "profiles" && profileQuery.hasNextPage && (
              <ProgressView
                // A new key per page, so that it can appear again after the next one.
                key={`more-${profiles.length}`}
                modifiers={[onAppear(() => profileQuery.fetchNextPage())]}
              />
            )}
          </Section>
        </List>
      </SwiftScreen>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button icon="person" onPress={() => router.push("/settings")} />
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button icon="plus" hidden={part === "profiles"} onPress={add} />
      </Stack.Toolbar>
    </>
  );
}
