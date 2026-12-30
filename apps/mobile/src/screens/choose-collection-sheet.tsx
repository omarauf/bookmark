import { Image, List, Section, Text } from "@expo/ui/swift-ui";
import { router, Stack } from "expo-router";

import { CollectionRow, Row } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { collectionTree, countInCollection } from "@/data/queries";
import { setFilters, useLibrary } from "@/data/store";
import { useTheme } from "@/theme";

export function ChooseCollectionSheet() {
  const theme = useTheme();
  const library = useLibrary();
  const selected = library.filters.collectionId;

  const choose = (collectionId: string | null) => {
    setFilters({ collectionId });
    router.back();
  };
  const check = (id: string | null) =>
    id === selected ? <Image systemName="checkmark" size={14} color={theme.tint} /> : null;

  return (
    <>
      <SwiftScreen>
        <List>
          <Section>
            <Row count={library.posts.length} onPress={() => choose(null)} accessory={check(null)}>
              <Image systemName="square.grid.2x2" size={18} color={theme.tint} />
              <Text>All posts</Text>
            </Row>
            {collectionTree(library.collections).map((collection) => (
              <CollectionRow
                key={collection.id}
                collection={collection}
                count={countInCollection(library, collection.id)}
                onPress={() => choose(collection.id)}
                accessory={check(collection.id)}
              />
            ))}
          </Section>
        </List>
      </SwiftScreen>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={() => router.back()}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}
