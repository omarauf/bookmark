import { Button, Label, List, Section, TextField, type TextFieldRef } from "@expo/ui/swift-ui";
import {
  autocorrectionDisabled,
  disabled,
  textInputAutocapitalization,
} from "@expo/ui/swift-ui/modifiers";
import { useRef, useState } from "react";

import { useDraft } from "@/components/organize-draft";
import { Check, TagRow } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { toggled } from "@/data/store";
import { tagName, useCreateTag, useTags } from "@/data/tags";
import { useTheme } from "@/theme";

export default function OrganizeTagsScreen() {
  const theme = useTheme();
  const { marks, change } = useDraft();
  const { tagIds } = marks;
  const { tags } = useTags();
  const createTag = useCreateTag();
  const field = useRef<TextFieldRef>(null);
  const [query, setQuery] = useState("");

  const wanted = tagName(query);
  const matches = tags.filter((tag) => tag.name.includes(wanted));

  const create = () =>
    createTag.mutate(wanted, {
      onSuccess: (tag) => {
        if (tag) change({ tagIds: [...tagIds, tag.id] });
        field.current?.clear();
        setQuery("");
      },
    });

  return (
    <SwiftScreen>
      <List>
        <Section>
          <TextField
            ref={field}
            placeholder="Find or create a tag"
            onTextChange={setQuery}
            modifiers={[autocorrectionDisabled(), textInputAutocapitalization("never")]}
          />
        </Section>
        <Section>
          {matches.map((tag) => {
            const isOn = tagIds.includes(tag.id);
            return (
              <TagRow
                key={tag.id}
                tag={tag}
                onPress={() => change({ tagIds: toggled(tagIds, tag.id) })}
                accessory={<Check isOn={isOn} color={isOn ? theme.tint : theme.secondary} />}
              />
            );
          })}
          {wanted !== "" && !tags.some((tag) => tag.name === wanted) && (
            <Button onPress={create} modifiers={[disabled(createTag.isPending)]}>
              <Label title={`Create “${wanted}”`} systemImage="plus" />
            </Button>
          )}
        </Section>
      </List>
    </SwiftScreen>
  );
}
