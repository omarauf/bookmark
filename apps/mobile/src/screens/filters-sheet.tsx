import { DatePicker, Form, Picker, Section, Text, Toggle } from "@expo/ui/swift-ui";
import { pickerStyle, tag } from "@expo/ui/swift-ui/modifiers";
import { router, Stack } from "expo-router";

import { type Chip, Chips } from "@/components/chips";
import { type Option, PickerOptions, Segments, SwiftScreen } from "@/components/swift-host";
import { resetSheetFilters, setFilters, toggled, useLibrary } from "@/data/store";
import type { Filters, PostType } from "@/data/types";

const sorts: Option<Filters["sort"]>[] = [
  { value: "added", label: "Date added" },
  { value: "published", label: "Date posted" },
  { value: "rating", label: "Your rating" },
];

const types: (Chip & { id: PostType })[] = [
  { id: "photo", label: "Photo" },
  { id: "video", label: "Video" },
  { id: "reel", label: "Reel" },
  { id: "carousel", label: "Carousel" },
  { id: "text", label: "Text" },
];

const anyone = "anyone";

const toDay = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
const fromDay = (day: string) => new Date(`${day}T12:00:00`);

export function FiltersSheet() {
  const { filters, tags, profiles } = useLibrary();
  const { sort, order, creatorId, range } = filters;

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
                { value: "newest", label: sort === "rating" ? "Highest first" : "Newest first" },
                { value: "oldest", label: sort === "rating" ? "Lowest first" : "Oldest first" },
              ]}
              value={order}
              onChange={(value) => setFilters({ order: value })}
            />
          </Section>
          <Section title="Type">
            <Chips
              chips={types}
              selected={filters.types}
              onPress={(id) => setFilters({ types: toggled(filters.types, id as PostType) })}
            />
          </Section>
          <Section title="Tags">
            <Chips
              chips={tags.map(({ id, color }) => ({ id, label: id, color }))}
              selected={filters.tagIds}
              onPress={(id) => setFilters({ tagIds: toggled(filters.tagIds, id) })}
            />
          </Section>
          <Section>
            <Picker
              label="Creator"
              selection={creatorId ?? anyone}
              onSelectionChange={(value: string) =>
                setFilters({ creatorId: value === anyone ? null : value })
              }
              modifiers={[pickerStyle("menu")]}
            >
              {[
                <Text key={anyone} modifiers={[tag(anyone)]}>
                  Any
                </Text>,
                ...profiles.map(({ id, name }) => (
                  <Text key={id} modifiers={[tag(id)]}>
                    {name}
                  </Text>
                )),
              ]}
            </Picker>
            <Toggle
              label="Limit by date posted"
              isOn={range !== null}
              onIsOnChange={(isOn) =>
                setFilters({ range: isOn ? { from: "2026-01-01", to: toDay(new Date()) } : null })
              }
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
        <Stack.Toolbar.Button onPress={resetSheetFilters}>Reset</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button variant="done" onPress={() => router.back()}>
          Done
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}
