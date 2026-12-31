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
import { buttonStyle, disabled, pickerStyle, tag } from "@expo/ui/swift-ui/modifiers";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { SwiftScreen } from "@/components/swift-host";
import {
  isInside,
  palette,
  useCollections,
  useDeleteCollection,
  useSaveCollection,
} from "@/data/collections";
import { plural } from "@/data/format";
import type { Collection } from "@/data/types";

const topLevel = "top";

export default function EditCollectionSheet() {
  const { id, parentId } = useLocalSearchParams<{ id?: string; parentId?: string }>();
  const { collections } = useCollections();
  const { create, update, isPending } = useSaveCollection();
  const existing = collections.find((entry) => entry.id === id);

  const [draft, setDraft] = useState({
    label: existing?.label ?? "",
    color: existing?.color ?? palette[0],
    parentId: existing?.parentId ?? parentId ?? null,
  });
  const labelText = useNativeState(draft.label);
  const [isDeleting, setIsDeleting] = useState(false);

  // A collection cannot be moved inside itself.
  const parents = collections.filter(
    (entry) => !existing || (entry.id !== existing.id && !isInside(entry, existing)),
  );
  const colors = palette.includes(draft.color) ? palette : [draft.color, ...palette];
  const label = draft.label.trim();
  const hasChildren = collections.some((entry) => entry.parentId === id);

  const save = () => {
    const onSuccess = () => router.back();
    if (existing) {
      update.mutate({ ...draft, label, id: existing.id, slug: existing.slug }, { onSuccess });
    } else {
      // The server makes the slug from the name when it is empty.
      create.mutate({ ...draft, label, slug: "" }, { onSuccess });
    }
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
              footer={
                <Text>
                  {hasChildren
                    ? "Move or delete the collections inside it first."
                    : "You choose where its items go before anything is deleted."}
                </Text>
              }
            >
              <DeleteCollection
                collection={existing}
                isDisabled={hasChildren}
                parent={collections.find((entry) => entry.id === existing.parentId)}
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
        <Stack.Toolbar.Button variant="done" disabled={label === "" || isPending} onPress={save}>
          Save
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}

type DeleteCollectionProps = {
  collection: Collection;
  parent?: Collection;
  isDisabled: boolean;
  isPresented: boolean;
  onIsPresentedChange: (isPresented: boolean) => void;
};

function DeleteCollection({
  collection,
  parent,
  isDisabled,
  isPresented,
  onIsPresentedChange,
}: DeleteCollectionProps) {
  const { mutate } = useDeleteCollection();
  const remove = (moveTo: string | null) =>
    mutate({ id: collection.id, moveTo }, { onSuccess: () => router.dismissTo("/library") });

  return (
    <ConfirmationDialog
      title={`Delete this collection? It holds ${plural(collection.count, "item")}.`}
      titleVisibility="visible"
      isPresented={isPresented}
      onIsPresentedChange={onIsPresentedChange}
    >
      <ConfirmationDialog.Trigger>
        <Button
          role="destructive"
          label="Delete collection"
          onPress={() => onIsPresentedChange(true)}
          modifiers={[disabled(isDisabled)]}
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
