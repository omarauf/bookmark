import { Button, Label, List, Section, TextField, type TextFieldRef } from "@expo/ui/swift-ui";
import { autocorrectionDisabled, textInputAutocapitalization } from "@expo/ui/swift-ui/modifiers";
import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";

import { Check, TagRow } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { countWithTag } from "@/data/queries";
import { addTag, marksOf, setMarks, toggled, useLibrary } from "@/data/store";
import { useTheme } from "@/theme";

export function OrganizeTagsScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const library = useLibrary();
  const { tagIds } = marksOf(library.marks, id);
  const field = useRef<TextFieldRef>(null);
  const [query, setQuery] = useState("");

  const wanted = query.trim().toLowerCase().replace(/\s+/g, "-");
  const matches = library.tags.filter((tag) => tag.id.includes(wanted));

  const create = () => {
    setMarks(id, { tagIds: [...tagIds, addTag(wanted)] });
    field.current?.clear();
    setQuery("");
  };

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
                count={countWithTag(library, tag.id)}
                onPress={() => setMarks(id, { tagIds: toggled(tagIds, tag.id) })}
                accessory={<Check isOn={isOn} color={isOn ? theme.tint : theme.secondary} />}
              />
            );
          })}
          {wanted !== "" && !library.tags.some((tag) => tag.id === wanted) && (
            <Button onPress={create}>
              <Label title={`Create “${wanted}”`} systemImage="plus" />
            </Button>
          )}
        </Section>
      </List>
    </SwiftScreen>
  );
}
