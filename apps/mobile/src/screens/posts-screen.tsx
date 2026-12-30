import { Button, ContentUnavailableView } from "@expo/ui/swift-ui";
import { router, Stack } from "expo-router";
import { View } from "react-native";

import { PostGrid } from "@/components/post-grid";
import { type Option, Segments, SwiftInline } from "@/components/swift-host";
import { postsFrom } from "@/data/queries";
import { resetSheetFilters, setDisplay, setFilters, setSettings, useLibrary } from "@/data/store";
import type { Display, Filters } from "@/data/types";

const platforms: Option<Filters["platform"]>[] = [
  { value: "all", label: "All" },
  { value: "instagram", label: "Instagram" },
  { value: "twitter", label: "Twitter" },
  { value: "tiktok", label: "TikTok" },
];

const sizes: Option<Display["size"]>[] = [
  { value: "S", label: "Small" },
  { value: "M", label: "Medium" },
  { value: "L", label: "Large" },
];

const shapes: Option<Display["shape"]>[] = [
  { value: "wide", label: "Wide" },
  { value: "square", label: "Square" },
  { value: "tall", label: "Tall" },
];

const fits: Option<Display["fit"]>[] = [
  { value: "cover", label: "Fill" },
  { value: "contain", label: "Fit" },
];

export function PostsScreen() {
  const library = useLibrary();
  const { filters, display, settings, collections } = library;
  const { platform, collectionId, types, tagIds, creatorId, range } = filters;
  const isFiltered = types.length > 0 || tagIds.length > 0 || creatorId !== null || range !== null;
  const collection = collections.find((entry) => entry.id === collectionId);

  return (
    <>
      <PostGrid
        posts={postsFrom(library, "feed")}
        source="feed"
        header={
          <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 10 }}>
            <SwiftInline>
              <Segments
                options={platforms}
                value={platform}
                onChange={(value) => setFilters({ platform: value })}
              />
            </SwiftInline>
          </View>
        }
        empty={
          <SwiftInline style={{ marginTop: 80 }}>
            <ContentUnavailableView
              title="No matching posts"
              systemImage="line.3.horizontal.decrease"
              description="Nothing matches this platform, collection and filters."
              actions={
                <Button
                  label="Reset filters"
                  onPress={() => {
                    resetSheetFilters();
                    setFilters({ platform: "all", collectionId: null });
                  }}
                />
              }
            />
          </SwiftInline>
        }
      />
      <Stack.Screen options={{ title: collection?.label ?? "All posts" }} />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button icon="folder" onPress={() => router.push("/choose-collection")} />
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="line.3.horizontal.decrease"
          variant={isFiltered ? "prominent" : "plain"}
          onPress={() => router.push("/filters")}
        />
        <Stack.Toolbar.Menu icon="slider.horizontal.3">
          <Stack.Toolbar.Menu inline title="Thumbnail size">
            {sizes.map(({ value, label }) => (
              <Stack.Toolbar.MenuAction
                key={value}
                isOn={display.size === value}
                onPress={() => setDisplay({ size: value })}
              >
                {label}
              </Stack.Toolbar.MenuAction>
            ))}
          </Stack.Toolbar.Menu>
          <Stack.Toolbar.Menu title="Shape">
            {shapes.map(({ value, label }) => (
              <Stack.Toolbar.MenuAction
                key={value}
                isOn={display.shape === value}
                onPress={() => setDisplay({ shape: value })}
              >
                {label}
              </Stack.Toolbar.MenuAction>
            ))}
          </Stack.Toolbar.Menu>
          <Stack.Toolbar.Menu title="Image">
            {fits.map(({ value, label }) => (
              <Stack.Toolbar.MenuAction
                key={value}
                isOn={display.fit === value}
                onPress={() => setDisplay({ fit: value })}
              >
                {label}
              </Stack.Toolbar.MenuAction>
            ))}
          </Stack.Toolbar.Menu>
          <Stack.Toolbar.MenuAction
            isOn={display.details}
            onPress={() => setDisplay({ details: !display.details })}
          >
            Creator and date
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            isOn={settings.autoplay}
            onPress={() => setSettings({ autoplay: !settings.autoplay })}
          >
            Autoplay videos
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
    </>
  );
}
