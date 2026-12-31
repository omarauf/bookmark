import { Image, List, Section, Text } from "@expo/ui/swift-ui";
import { router, Stack } from "expo-router";

import { CollectionRow, Row } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { useCollections } from "@/data/collections";
import { setFilters, useStore } from "@/data/store";
import { useTheme } from "@/theme";

export default function ChooseCollectionSheet() {
  const theme = useTheme();
  const selected = useStore().filters.collectionId;
  const { collections } = useCollections();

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
            <Row onPress={() => choose(null)} accessory={check(null)}>
              <Image systemName="square.grid.2x2" size={18} color={theme.tint} />
              <Text>All posts</Text>
            </Row>
            {collections.map((collection) => (
              <CollectionRow
                key={collection.id}
                collection={collection}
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
