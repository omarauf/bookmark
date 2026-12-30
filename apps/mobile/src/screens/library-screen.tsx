import { List, Section } from "@expo/ui/swift-ui";
import { listRowBackground, listRowInsets } from "@expo/ui/swift-ui/modifiers";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";

import { CollectionRow, ProfileRow, TagRow } from "@/components/rows";
import { type Option, Segments, SwiftScreen } from "@/components/swift-host";
import { collectionTree, countByCreator, countInCollection, countWithTag } from "@/data/queries";
import { addTag, useLibrary } from "@/data/store";

type Part = "collections" | "tags" | "profiles";

const parts: Option<Part>[] = [
  { value: "collections", label: "Collections" },
  { value: "tags", label: "Tags" },
  { value: "profiles", label: "Profiles" },
];

export function LibraryScreen() {
  const library = useLibrary();
  const [part, setPart] = useState<Part>("collections");

  const add = () =>
    part === "tags"
      ? Alert.prompt("New tag", undefined, (name) => {
          addTag(name);
        })
      : router.push("/edit-collection");

  const byCount = <T extends { count: number }>(a: T, b: T) => b.count - a.count;

  return (
    <>
      <SwiftScreen>
        <List>
          <Section
            modifiers={[
              listRowBackground("transparent"),
              listRowInsets({ top: 0, bottom: 0, leading: 0, trailing: 0 }),
            ]}
          >
            <Segments options={parts} value={part} onChange={setPart} />
          </Section>
          <Section>
            {part === "collections"
              ? collectionTree(library.collections).map((collection) => (
                  <CollectionRow
                    key={collection.id}
                    collection={collection}
                    count={countInCollection(library, collection.id)}
                  />
                ))
              : part === "tags"
                ? library.tags
                    .map((tag) => ({ tag, count: countWithTag(library, tag.id) }))
                    .sort(byCount)
                    .map(({ tag, count }) => <TagRow key={tag.id} tag={tag} count={count} />)
                : library.profiles
                    .map((profile) => ({ profile, count: countByCreator(library, profile.id) }))
                    .sort(byCount)
                    .map(({ profile, count }) => (
                      <ProfileRow key={profile.id} profile={profile} count={count} />
                    ))}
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
