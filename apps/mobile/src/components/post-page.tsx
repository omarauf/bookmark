import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { formatCount, formatDate, formatDuration } from "@/data/format";
import { useLibrary } from "@/data/store";
import type { Post, Scene } from "@/data/types";
import { usePlayback } from "@/hooks/use-playback";
import { useTheme } from "@/theme";

import { actionBarHeight } from "./post-actions";
import { Avatar, SceneImage } from "./scene-image";

const navigationBarHeight = 54;

type PostPageProps = { post: Post; width: number; height: number; isActive: boolean };

export function PostPage({ post, width, height, isActive }: PostPageProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = insets.bottom + actionBarHeight + 16;

  if (post.platform === "tiktok") {
    return (
      <View style={{ width, height, backgroundColor: "#000000" }}>
        <ImmersiveVideo post={post} isActive={isActive} bottom={bottom} />
      </View>
    );
  }

  return (
    <View
      style={{
        width,
        height,
        paddingTop: insets.top + navigationBarHeight,
        paddingBottom: bottom,
        backgroundColor: theme.background,
      }}
    >
      {post.platform === "instagram" ? (
        <InstagramPost post={post} width={width} isActive={isActive} />
      ) : (
        <TwitterPost post={post} width={width} />
      )}
    </View>
  );
}

function Creator({
  id,
  color,
  subtitleColor,
}: {
  id: string;
  color: string;
  subtitleColor: string;
}) {
  const { profiles } = useLibrary();
  const profile = profiles.find((entry) => entry.id === id);
  if (!profile) return null;
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/profile/[id]", params: { id } })}
      style={{ flexDirection: "row", alignItems: "center", gap: 11 }}
    >
      <Avatar scene={profile.avatar} />
      <View>
        <Text style={{ fontSize: 15, fontWeight: "600", color }}>{profile.name}</Text>
        <Text style={{ fontSize: 13, color: subtitleColor }}>@{profile.username}</Text>
      </View>
    </Pressable>
  );
}

function Caption({ text, color }: { text: string; color: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  return (
    <Text
      numberOfLines={isExpanded ? undefined : 3}
      onPress={() => setIsExpanded(!isExpanded)}
      style={{ fontSize: 15, lineHeight: 21, color }}
    >
      {text}
    </Text>
  );
}

function InstagramPost({ post, width, isActive }: Omit<PostPageProps, "height">) {
  const theme = useTheme();
  return (
    <>
      <View style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
        <Creator id={post.creatorId} color={theme.text} subtitleColor={theme.secondary} />
      </View>
      <View style={{ width, aspectRatio: 1 / 1.1, flexShrink: 1 }}>
        {post.duration ? (
          <InlineVideo scene={post.scenes[0]} duration={post.duration} isActive={isActive} />
        ) : (
          <MediaPager scenes={post.scenes} width={width} />
        )}
      </View>
      <View style={{ padding: 16, gap: 8 }}>
        <Text style={{ fontSize: 13, color: theme.secondary, fontVariant: ["tabular-nums"] }}>
          {[
            ...post.stats.map(({ value, label }) => `${formatCount(value)} ${label}`),
            formatDate(post.publishedAt),
          ].join("   ")}
        </Text>
        <Caption text={post.caption} color={theme.text} />
        {post.location && (
          <IconLine icon="mappin.and.ellipse" text={post.location} color={theme.secondary} />
        )}
      </View>
    </>
  );
}

function MediaPager({ scenes, width }: { scenes: Scene[]; width: number }) {
  const [index, setIndex] = useState(0);
  return (
    <>
      <FlatList
        horizontal
        pagingEnabled
        data={scenes}
        keyExtractor={(scene) => scene}
        scrollEnabled={scenes.length > 1}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={({ nativeEvent }) =>
          setIndex(Math.round(nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item }) => <SceneImage scene={item} style={{ width, height: "100%" }} />}
      />
      {scenes.length > 1 && (
        <Pill style={{ top: 12, right: 12 }} text={`${index + 1} of ${scenes.length}`} />
      )}
    </>
  );
}

function InlineVideo({
  scene,
  duration,
  isActive,
}: {
  scene: Scene;
  duration: number;
  isActive: boolean;
}) {
  const { position, isPlaying, isMuted, togglePlaying, toggleMuted } = usePlayback(
    duration,
    isActive,
  );
  return (
    <Pressable onPress={togglePlaying} style={{ flex: 1 }}>
      <SceneImage scene={scene} style={{ flex: 1 }} />
      {!isPlaying && <PlayMark />}
      <Pill
        style={{ bottom: 12, left: 12 }}
        text={`${formatDuration(position)} / ${formatDuration(duration)}`}
      />
      <Pressable
        onPress={toggleMuted}
        hitSlop={10}
        style={{ position: "absolute", right: 16, bottom: 14 }}
      >
        <MuteIcon isMuted={isMuted} />
      </Pressable>
    </Pressable>
  );
}

function ImmersiveVideo({
  post,
  isActive,
  bottom,
}: {
  post: Post;
  isActive: boolean;
  bottom: number;
}) {
  const duration = post.duration ?? 0;
  const { position, isPlaying, isMuted, togglePlaying, toggleMuted } = usePlayback(
    duration,
    isActive,
  );
  const faded = "rgba(255,255,255,0.75)";

  return (
    <Pressable onPress={togglePlaying} style={{ flex: 1, justifyContent: "flex-end" }}>
      <SceneImage
        scene={post.scenes[0]}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />
      {!isPlaying && <PlayMark />}
      <View
        style={{
          gap: 10,
          paddingTop: 120,
          paddingHorizontal: 20,
          paddingBottom: bottom,
          experimental_backgroundImage:
            "linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.72) 45%, rgba(0,0,0,0.92))",
        }}
      >
        <Creator id={post.creatorId} color="#ffffff" subtitleColor={faded} />
        <Caption text={post.caption} color="#ffffff" />
        {post.music && <IconLine icon="music.note" text={post.music} color="#ffffff" />}
        <Text style={{ fontSize: 13, fontWeight: "500", color: "#ffffff" }}>
          {post.stats.map(({ value, label }) => `${formatCount(value)} ${label}`).join("   ")}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Time seconds={position} />
          <View
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              backgroundColor: "rgba(255,255,255,0.3)",
            }}
          >
            <View
              style={{
                width: `${duration ? (position / duration) * 100 : 0}%`,
                height: 4,
                borderRadius: 2,
                backgroundColor: "#ffffff",
              }}
            />
          </View>
          <Time seconds={duration} />
          <Pressable onPress={toggleMuted} hitSlop={12}>
            <MuteIcon isMuted={isMuted} />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

function TwitterPost({ post, width }: { post: Post; width: number }) {
  const theme = useTheme();
  const { profiles } = useLibrary();
  const quoted = profiles.find((profile) => profile.id === post.quote?.creatorId);

  return (
    <View style={{ flexShrink: 1, paddingHorizontal: 16, paddingTop: 10, gap: 14 }}>
      <Creator id={post.creatorId} color={theme.text} subtitleColor={theme.secondary} />
      <Text selectable style={{ fontSize: 20, lineHeight: 28, color: theme.text }}>
        {post.caption}
      </Text>
      {post.scenes.length > 0 && (
        <View
          style={{
            width: width - 32,
            aspectRatio: 4 / 3,
            flexShrink: 1,
            borderRadius: 18,
            borderCurve: "continuous",
            overflow: "hidden",
          }}
        >
          <MediaPager scenes={post.scenes} width={width - 32} />
        </View>
      )}
      {post.quote && quoted && (
        <View
          style={{
            flexShrink: 1,
            borderWidth: 1,
            borderColor: theme.separator,
            borderRadius: 18,
            borderCurve: "continuous",
            overflow: "hidden",
          }}
        >
          <View style={{ padding: 14, gap: 8 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Avatar scene={quoted.avatar} size={24} />
              <Text style={{ fontSize: 14, fontWeight: "600", color: theme.text }}>
                {quoted.name}
              </Text>
              <Text style={{ fontSize: 14, color: theme.secondary }}>@{quoted.username}</Text>
            </View>
            <Text style={{ fontSize: 15, lineHeight: 21, color: theme.text }}>
              {post.quote.text}
            </Text>
          </View>
          <SceneImage scene={post.quote.scene} style={{ width: "100%", aspectRatio: 2 }} />
        </View>
      )}
      <Text style={{ fontSize: 13, color: theme.secondary }}>{formatDate(post.publishedAt)}</Text>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          paddingTop: 14,
          borderTopWidth: 1,
          borderTopColor: theme.separator,
        }}
      >
        {post.stats.map(({ value, label }) => (
          <View key={label} style={{ gap: 2 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text }}>
              {formatCount(value)}
            </Text>
            <Text style={{ fontSize: 13, color: theme.secondary }}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const IconLine = ({
  icon,
  text,
  color,
}: {
  icon: "mappin.and.ellipse" | "music.note";
  text: string;
  color: string;
}) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
    <SymbolView name={icon} size={14} tintColor={color} />
    <Text style={{ fontSize: 13, color }}>{text}</Text>
  </View>
);

const Time = ({ seconds }: { seconds: number }) => (
  <Text
    style={{ fontSize: 12, fontWeight: "600", color: "#ffffff", fontVariant: ["tabular-nums"] }}
  >
    {formatDuration(seconds)}
  </Text>
);

const MuteIcon = ({ isMuted }: { isMuted: boolean }) => (
  <SymbolView
    name={isMuted ? "speaker.slash.fill" : "speaker.wave.2.fill"}
    size={20}
    tintColor="#ffffff"
  />
);

const Pill = ({
  text,
  style,
}: {
  text: string;
  style: { top?: number; right?: number; bottom?: number; left?: number };
}) => (
  <View
    pointerEvents="none"
    style={{
      position: "absolute",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 14,
      backgroundColor: "rgba(0,0,0,0.6)",
      ...style,
    }}
  >
    <Text
      style={{ fontSize: 13, fontWeight: "600", color: "#ffffff", fontVariant: ["tabular-nums"] }}
    >
      {text}
    </Text>
  </View>
);

export const PlayMark = () => (
  <View
    pointerEvents="none"
    style={{
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <View
      style={{
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0,0,0,0.55)",
      }}
    >
      <SymbolView name="play.fill" size={26} tintColor="#ffffff" />
    </View>
  </View>
);
