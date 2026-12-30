import {
  Button,
  ConfirmationDialog,
  Form,
  HStack,
  Image,
  Picker,
  Section,
  Text,
  TextField,
  useNativeState,
} from "@expo/ui/swift-ui";
import { buttonStyle, pickerStyle, tag } from "@expo/ui/swift-ui/modifiers";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { SwiftScreen } from "@/components/swift-host";
import { plural } from "@/data/format";
import { collectionBranch, collectionTree } from "@/data/queries";
import { deleteCollection, marksOf, palette, saveCollection, useLibrary } from "@/data/store";

const topLevel = "top";

export function EditCollectionSheet() {
  const { id, parentId } = useLocalSearchParams<{ id?: string; parentId?: string }>();
  const { collections, marks } = useLibrary();
  const existing = collections.find((entry) => entry.id === id);

  const [draft, setDraft] = useState({
    label: existing?.label ?? "",
    color: existing?.color ?? palette[0],
    parentId: existing?.parentId ?? parentId ?? null,
  });
  const labelText = useNativeState(draft.label);
  const [isDeleting, setIsDeleting] = useState(false);

  // A collection cannot be moved inside itself.
  const branch = id ? collectionBranch(collections, id) : [];
  const parents = collectionTree(collections).filter((entry) => !branch.includes(entry.id));
  const colors = palette.includes(draft.color) ? palette : [draft.color, ...palette];
  const label = draft.label.trim();

  const save = () => {
    saveCollection({ ...draft, label, id });
    router.back();
  };

  return (
    <>
      <SwiftScreen>
        <Form>
          <Section>
            <TextField
              text={labelText}
              placeholder="Name"
              autoFocus={!existing}
              onTextChange={(value) => setDraft((now) => ({ ...now, label: value }))}
            />
            <Picker
              label="Inside"
              selection={draft.parentId ?? topLevel}
              onSelectionChange={(value: string) =>
                setDraft((now) => ({ ...now, parentId: value === topLevel ? null : value }))
              }
              modifiers={[pickerStyle("menu")]}
            >
              {[{ id: topLevel, label: "Nothing" }, ...parents].map((entry) => (
                <Text key={entry.id} modifiers={[tag(entry.id)]}>
                  {entry.label}
                </Text>
              ))}
            </Picker>
          </Section>
          <Section title="Color">
            <HStack spacing={10}>
              {colors.map((color) => (
                <Button
                  key={color}
                  onPress={() => setDraft((now) => ({ ...now, color }))}
                  modifiers={[buttonStyle("plain")]}
                >
                  <Image
                    systemName={draft.color === color ? "checkmark.circle.fill" : "circle.fill"}
                    size={32}
                    color={color}
                  />
                </Button>
              ))}
            </HStack>
          </Section>
          {existing && (
            <Section
              footer={<Text>You choose where its items go before anything is deleted.</Text>}
            >
              <DeleteCollection
                id={existing.id}
                parent={collections.find((entry) => entry.id === existing.parentId)}
                count={
                  Object.keys(marks).filter((itemId) =>
                    marksOf(marks, itemId).collectionIds.includes(existing.id),
                  ).length
                }
                isPresented={isDeleting}
                onIsPresentedChange={setIsDeleting}
              />
            </Section>
          )}
        </Form>
      </SwiftScreen>
      <Stack.Screen options={{ title: existing ? "Edit collection" : "New collection" }} />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={() => router.back()}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button variant="done" disabled={label === ""} onPress={save}>
          Save
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}

type DeleteCollectionProps = {
  id: string;
  parent?: { id: string; label: string };
  count: number;
  isPresented: boolean;
  onIsPresentedChange: (isPresented: boolean) => void;
};

function DeleteCollection({
  id,
  parent,
  count,
  isPresented,
  onIsPresentedChange,
}: DeleteCollectionProps) {
  const remove = (moveTo: string | null) => {
    router.dismissTo("/library");
    deleteCollection(id, moveTo);
  };

  return (
    <ConfirmationDialog
      title={`Delete this collection? It holds ${plural(count, "item")}.`}
      titleVisibility="visible"
      isPresented={isPresented}
      onIsPresentedChange={onIsPresentedChange}
    >
      <ConfirmationDialog.Trigger>
        <Button
          role="destructive"
          label="Delete collection"
          onPress={() => onIsPresentedChange(true)}
        />
      </ConfirmationDialog.Trigger>
      <ConfirmationDialog.Actions>
        {parent && (
          <Button
            label={`Delete and move items to ${parent.label}`}
            role="destructive"
            onPress={() => remove(parent.id)}
          />
        )}
        <Button
          label="Delete and leave items unfiled"
          role="destructive"
          onPress={() => remove(null)}
        />
        <Button label="Cancel" role="cancel" />
      </ConfirmationDialog.Actions>
    </ConfirmationDialog>
  );
}
