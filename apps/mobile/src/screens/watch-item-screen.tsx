import { Button, HStack, Label, ProgressView } from "@expo/ui/swift-ui";
import { buttonStyle, controlSize, disabled, frame } from "@expo/ui/swift-ui/modifiers";
import { Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Linking, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { OrganizeButton } from "@/components/organize-button";
import { PlayMark } from "@/components/post-page";
import { SceneImage } from "@/components/scene-image";
import { SwiftInline } from "@/components/swift-host";
import { formatCount, formatDate } from "@/data/format";
import { markDownloaded, marksOf, useLibrary } from "@/data/store";
import type { Title, Video, WatchItem } from "@/data/types";
import { useFakeJob } from "@/hooks/use-fake-job";
import { useTheme } from "@/theme";

const websites: Record<WatchItem["kind"], string> = {
  movie: "https://www.imdb.com",
  tv: "https://www.imdb.com",
  anime: "https://myanimelist.net",
  video: "https://www.youtube.com",
};

export function WatchItemScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { watch } = useLibrary();
  const insets = useSafeAreaInsets();
  const item = watch.find((entry) => entry.id === id);
  if (!item) return null;

  return (
    <>
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        <ScrollView
          contentInsetAdjustmentBehavior={item.kind === "video" ? "automatic" : "never"}
          contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}
        >
          {item.kind === "video" ? <VideoDetail video={item} /> : <TitleDetail title={item} />}
        </ScrollView>
        <View style={{ position: "absolute", left: 20, right: 20, bottom: insets.bottom + 4 }}>
          <OrganizeButton id={id} prominent />
        </View>
      </View>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="arrow.up.right.square"
          onPress={() => Linking.openURL(websites[item.kind])}
        />
      </Stack.Toolbar>
    </>
  );
}

function TitleDetail({ title }: { title: Title }) {
  const theme = useTheme();
  const { marks } = useLibrary();
  const { height } = useWindowDimensions();
  const { rate } = marksOf(marks, title.id);
  const source = title.kind === "anime" ? "MyAnimeList" : "IMDb";

  return (
    <>
      <SceneImage scene={title.scene} style={{ width: "100%", height: height * 0.38 }} />
      <View style={{ padding: 16, gap: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 16, marginTop: -76 }}>
          <View
            style={{
              width: 122,
              aspectRatio: 2 / 3,
              padding: 3,
              borderRadius: 15,
              borderCurve: "continuous",
              backgroundColor: theme.background,
            }}
          >
            <SceneImage scene={title.scene} style={{ flex: 1, borderRadius: 12 }} />
          </View>
          <View style={{ flex: 1, gap: 4, paddingBottom: 4 }}>
            <Text selectable style={{ fontSize: 24, fontWeight: "700", color: theme.text }}>
              {title.name}
            </Text>
            <Text style={{ fontSize: 14, color: theme.secondary }}>
              {[title.released, title.format, title.details].filter(Boolean).join(" · ")}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 28 }}>
          {title.rating !== undefined && (
            <Score
              value={title.rating.toFixed(1)}
              label={`${source}, ${formatCount(title.votes ?? 0)} votes`}
              isStarred
            />
          )}
          <Score value={rate ? String(rate) : "–"} label="Your rating" />
        </View>
        {title.plot && (
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: theme.text }}>
            {title.plot}
          </Text>
        )}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {title.genres.map((genre) => (
            <Text
              key={genre}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 18,
                overflow: "hidden",
                fontSize: 14,
                fontWeight: "600",
                color: theme.text,
                backgroundColor: theme.fill,
              }}
            >
              {genre}
            </Text>
          ))}
        </View>
        {title.credits.map(({ label, value }) => (
          <View key={label} style={{ flexDirection: "row" }}>
            <Text style={{ width: 90, fontSize: 14, color: theme.secondary }}>{label}</Text>
            <Text selectable style={{ flex: 1, fontSize: 14, color: theme.text }}>
              {value}
            </Text>
          </View>
        ))}
      </View>
    </>
  );
}

function Score({ value, label, isStarred }: { value: string; label: string; isStarred?: true }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {isStarred && <SymbolView name="star.fill" size={17} tintColor={theme.star} />}
        <Text style={{ fontSize: 20, fontWeight: "700", color: theme.text }}>{value}</Text>
      </View>
      <Text style={{ fontSize: 13, color: theme.secondary }}>{label}</Text>
    </View>
  );
}

function VideoDetail({ video }: { video: Video }) {
  const theme = useTheme();
  const download = useFakeJob(() => markDownloaded(video.id));
  const refresh = useFakeJob();
  const openVideo = () => Linking.openURL(websites.video);

  return (
    <>
      <Pressable onPress={openVideo} style={{ aspectRatio: 16 / 9 }}>
        <SceneImage scene={video.scene} style={{ flex: 1 }} />
        <PlayMark />
      </Pressable>
      <View style={{ padding: 16, gap: 14 }}>
        <Text selectable style={{ fontSize: 21, fontWeight: "700", color: theme.text }}>
          {video.name}
        </Text>
        <Text style={{ fontSize: 14, lineHeight: 20, color: theme.secondary }}>
          {`${video.channel} · ${formatDate(video.publishedAt)}\n${formatCount(video.views)} views · ${formatCount(video.likes)} likes · ${formatCount(video.comments)} comments`}
        </Text>
        <SwiftInline>
          <HStack spacing={10}>
            <JobButton
              title={video.downloaded ? "Downloaded" : "Download"}
              systemImage={video.downloaded ? "checkmark" : "arrow.down.to.line"}
              isRunning={download.status === "running"}
              isDisabled={video.downloaded}
              onPress={download.start}
            />
            <JobButton
              title={refresh.status === "done" ? "Up to date" : "Refresh"}
              systemImage="arrow.clockwise"
              isRunning={refresh.status === "running"}
              onPress={refresh.start}
            />
          </HStack>
        </SwiftInline>
        {video.description !== "" && (
          <Text selectable style={{ fontSize: 15, lineHeight: 22, color: theme.text }}>
            {video.description}
          </Text>
        )}
        {video.downloaded && (
          <View
            style={{
              gap: 2,
              padding: 16,
              borderRadius: 18,
              borderCurve: "continuous",
              backgroundColor: theme.fill,
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: "600", color: theme.text }}>Saved copy</Text>
            <Text style={{ fontSize: 13, color: theme.secondary }}>1920 × 1080</Text>
          </View>
        )}
      </View>
    </>
  );
}

type JobButtonProps = {
  title: string;
  systemImage: "checkmark" | "arrow.down.to.line" | "arrow.clockwise";
  isRunning: boolean;
  isDisabled?: boolean;
  onPress: () => void;
};

const JobButton = ({ title, systemImage, isRunning, isDisabled, onPress }: JobButtonProps) => (
  <Button
    onPress={onPress}
    modifiers={[buttonStyle("bordered"), controlSize("large"), disabled(isRunning || isDisabled)]}
  >
    <HStack modifiers={[frame({ maxWidth: Infinity })]}>
      {isRunning ? <ProgressView /> : <Label title={title} systemImage={systemImage} />}
    </HStack>
  </Button>
);
