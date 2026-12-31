import {
  Button,
  HStack,
  Image,
  Label,
  List,
  Section,
  Spacer,
  Text,
  TextField,
  Toggle,
  useNativeState,
} from "@expo/ui/swift-ui";
import {
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  frame,
  monospacedDigit,
  shapes,
} from "@expo/ui/swift-ui/modifiers";
import { router, Stack } from "expo-router";

import { Chips } from "@/components/chips";
import { useDraft } from "@/components/organize-draft";
import { Row } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { deepestOnly, useCollections } from "@/data/collections";
import { useUpdateItem } from "@/data/items";
import { toggled } from "@/data/store";
import { useTags } from "@/data/tags";
import { useTheme } from "@/theme";

/** Works on any item: posts, profiles, movies and videos. */
export default function OrganizeScreen() {
  const theme = useTheme();
  const { item, marks, change } = useDraft();
  const { favorite, rate, note, tagIds, collectionIds } = marks;
  const { id } = item;
  const { tags } = useTags();
  const { collections } = useCollections();
  const updateItem = useUpdateItem();
  const noteText = useNativeState(note);

  const save = () => {
    updateItem(item, { ...marks, collectionIds: deepestOnly(collectionIds, collections) });
    router.back();
  };

  return (
    <>
      <SwiftScreen>
        <List>
          <Section>
            <Stars rate={rate} onChange={(value) => change({ rate: value })} />
            <Toggle
              label="Favorite"
              isOn={favorite}
              onIsOnChange={(isOn) => change({ favorite: isOn })}
            />
          </Section>
          <Section title="Tags">
            {tagIds.length > 0 && (
              <Chips
                chips={tags
                  .filter((tag) => tagIds.includes(tag.id))
                  .map((tag) => ({ id: tag.id, label: tag.name, color: tag.color }))}
                selected={[]}
                onPress={(tagId) => change({ tagIds: toggled(tagIds, tagId) })}
              />
            )}
            <Button
              onPress={() => router.push({ pathname: "/organize/[id]/tags", params: { id } })}
            >
              <Label title="Add tag" systemImage="plus" />
            </Button>
          </Section>
          <Section title="Collections">
            {collections
              .filter((collection) => collectionIds.includes(collection.id))
              .map((collection) => (
                <Row
                  key={collection.id}
                  onPress={() => change({ collectionIds: toggled(collectionIds, collection.id) })}
                  accessory={<Image systemName="xmark" size={13} color={theme.secondary} />}
                >
                  <Image systemName="folder.fill" size={18} color={collection.color} />
                  <Text>{collection.label}</Text>
                </Row>
              ))}
            <Button
              onPress={() =>
                router.push({ pathname: "/organize/[id]/collections", params: { id } })
              }
            >
              <Label title="Add to collection" systemImage="plus" />
            </Button>
          </Section>
          <Section title="Note">
            <TextField
              text={noteText}
              axis="vertical"
              placeholder="Add a note"
              onTextChange={(text) => {
                if (text !== note) change({ note: text });
              }}
            />
          </Section>
        </List>
      </SwiftScreen>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={() => router.back()}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button variant="done" onPress={save}>
          Save
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}

function Stars({ rate, onChange }: { rate: number; onChange: (rate: number) => void }) {
  const theme = useTheme();
  // Five stars on a ten point scale. Tapping the same star again gives half, then clears.
  const press = (star: number) => {
    const full = star * 2;
    onChange(rate === full ? full - 1 : rate === full - 1 ? 0 : full);
  };

  return (
    <HStack spacing={6}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Button key={star} onPress={() => press(star)} modifiers={[buttonStyle("plain")]}>
          <Image
            systemName={
              rate >= star * 2
                ? "star.fill"
                : rate === star * 2 - 1
                  ? "star.leadinghalf.filled"
                  : "star"
            }
            size={26}
            color={theme.star}
            modifiers={[frame({ width: 38, height: 40 }), contentShape(shapes.rectangle())]}
          />
        </Button>
      ))}
      <Spacer />
      <Text
        modifiers={[
          font({ weight: "semibold" }),
          monospacedDigit(),
          foregroundStyle(rate ? theme.text : theme.secondary),
        ]}
      >
        {rate ? `${rate} / 10` : "Not rated"}
      </Text>
    </HStack>
  );
}
