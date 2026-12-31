import { List, Section } from "@expo/ui/swift-ui";

import { useDraft } from "@/components/organize-draft";
import { Check, CollectionRow } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { useCollections } from "@/data/collections";
import { toggled } from "@/data/store";
import { useTheme } from "@/theme";

export default function OrganizeCollectionsScreen() {
  const theme = useTheme();
  const { marks, change } = useDraft();
  const { collectionIds } = marks;
  const { collections } = useCollections();

  return (
    <SwiftScreen>
      <List>
        <Section>
          {collections.map((collection) => {
            const isOn = collectionIds.includes(collection.id);
            return (
              <CollectionRow
                key={collection.id}
                collection={collection}
                onPress={() => change({ collectionIds: toggled(collectionIds, collection.id) })}
                accessory={<Check isOn={isOn} color={isOn ? theme.tint : theme.secondary} />}
              />
            );
          })}
        </Section>
      </List>
    </SwiftScreen>
  );
}
