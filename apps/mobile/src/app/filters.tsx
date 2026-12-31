import {
  DatePicker,
  Form,
  Picker,
  Section,
  TextField,
  type TextFieldRef,
  Toggle,
  useNativeState,
} from "@expo/ui/swift-ui";
import { autocorrectionDisabled, pickerStyle } from "@expo/ui/swift-ui/modifiers";
import { router, Stack } from "expo-router";
import { useEffect, useRef, useState } from "react";

import { type Chip, Chips } from "@/components/chips";
import { type Option, PickerOptions, Segments, SwiftScreen } from "@/components/swift-host";
import { resetSheetFilters, setFilters, toggled, useStore } from "@/data/store";
import { useTags } from "@/data/tags";
import type { Filters } from "@/data/types";
import { useDebounced } from "@/hooks/use-debounced";

const sorts: Option<Filters["sort"]>[] = [
  { value: "addedAt", label: "Date added" },
  { value: "publishedAt", label: "Date posted" },
  { value: "rate", label: "Your rating" },
  { value: "likes", label: "Likes" },
  { value: "views", label: "Views" },
];

const types: (Chip & { id: NonNullable<Filters["type"]> })[] = [
  { id: "Photo", label: "Photo" },
  { id: "Video", label: "Video" },
  { id: "Reel", label: "Reel" },
  { id: "Carousel", label: "Carousel" },
  { id: "IGTV", label: "IGTV" },
];

const toDay = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
const lastYear = () => {
  const from = new Date();
  from.setFullYear(from.getFullYear() - 1);
  return { from: toDay(from), to: toDay(new Date()) };
};
const fromDay = (day: string) => new Date(`${day}T12:00:00`);

export default function FiltersSheet() {
  const { filters } = useStore();
  const { tags } = useTags();
  const { sort, order, range } = filters;
  const isByDate = sort === "addedAt" || sort === "publishedAt";

  const creatorField = useRef<TextFieldRef>(null);
  const creatorText = useNativeState(filters.creator);
  const [creator, setCreator] = useState(filters.creator);
  const settledCreator = useDebounced(creator);
  useEffect(() => setFilters({ creator: settledCreator }), [settledCreator]);

  const done = () => {
    // Typing may not have settled yet.
    setFilters({ creator });
    router.back();
  };
  const reset = () => {
    creatorField.current?.clear();
    setCreator("");
    resetSheetFilters();
  };

  return (
    <>
      <SwiftScreen>
        <Form>
          <Section>
            <Picker
              label="Sort by"
              selection={sort}
              onSelectionChange={(value: Filters["sort"]) => setFilters({ sort: value })}
              modifiers={[pickerStyle("menu")]}
            >
              {PickerOptions({ options: sorts })}
            </Picker>
            <Segments
              options={[
                { value: "desc", label: isByDate ? "Newest first" : "Highest first" },
                { value: "asc", label: isByDate ? "Oldest first" : "Lowest first" },
              ]}
              value={order}
              onChange={(value) => setFilters({ order: value })}
            />
          </Section>
          <Section title="Instagram type">
            <Chips
              chips={types}
              selected={filters.type ? [filters.type] : []}
              onPress={(id) =>
                setFilters({ type: id === filters.type ? null : (id as Filters["type"]) })
              }
            />
          </Section>
          <Section title="Any of these tags">
            <Chips
              chips={tags.map(({ id, name, color }) => ({ id, label: name, color }))}
              selected={filters.tagIds}
              onPress={(id) => setFilters({ tagIds: toggled(filters.tagIds, id) })}
            />
          </Section>
          <Section>
            <TextField
              ref={creatorField}
              text={creatorText}
              placeholder="Creator name"
              onTextChange={setCreator}
              modifiers={[autocorrectionDisabled()]}
            />
            <Toggle
              label="Limit by date posted"
              isOn={range !== null}
              onIsOnChange={(isOn) => setFilters({ range: isOn ? lastYear() : null })}
            />
            {range && (
              <DatePicker
                title="From"
                selection={fromDay(range.from)}
                displayedComponents={["date"]}
                onDateChange={(date) => setFilters({ range: { ...range, from: toDay(date) } })}
              />
            )}
            {range && (
              <DatePicker
                title="To"
                selection={fromDay(range.to)}
                displayedComponents={["date"]}
                onDateChange={(date) => setFilters({ range: { ...range, to: toDay(date) } })}
              />
            )}
          </Section>
        </Form>
      </SwiftScreen>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={reset}>Reset</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button variant="done" onPress={done}>
          Done
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}
