import { List, Section } from "@expo/ui/swift-ui";
import { useLocalSearchParams } from "expo-router";

import { Check, CollectionRow } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { collectionTree, countInCollection } from "@/data/queries";
import { marksOf, setMarks, toggled, useLibrary } from "@/data/store";
import { useTheme } from "@/theme";

export function OrganizeCollectionsScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const library = useLibrary();
  const { collectionIds } = marksOf(library.marks, id);

  return (
    <SwiftScreen>
      <List>
        <Section>
          {collectionTree(library.collections).map((collection) => {
            const isOn = collectionIds.includes(collection.id);
            return (
              <CollectionRow
                key={collection.id}
                collection={collection}
                count={countInCollection(library, collection.id)}
                onPress={() =>
                  setMarks(id, { collectionIds: toggled(collectionIds, collection.id) })
                }
                accessory={<Check isOn={isOn} color={isOn ? theme.tint : theme.secondary} />}
              />
            );
          })}
        </Section>
      </List>
    </SwiftScreen>
  );
}
