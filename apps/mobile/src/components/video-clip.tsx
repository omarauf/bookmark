import { useEvent } from "expo";
import { useIsFocused } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useVideoPlayer, type VideoPlayer, VideoView } from "expo-video";
import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";

import { fileUrl } from "@/data/config";
import { formatDuration } from "@/data/format";
import { useStore } from "@/data/store";
import type { NormalizedMedia } from "@/data/types";

import { Picture } from "./picture";
import { Pill } from "./pill";

type Video = Extract<NormalizedMedia, { type: "video" }>;

type Clip = { position: number; duration: number; isMuted: boolean; toggleMuted: () => void };

type VideoClipProps = {
  media: Video;
  isActive: boolean;
  contentFit: "cover" | "contain";
  controls: (clip: Clip) => React.ReactElement;
};

const fill = { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 } as const;

/** Only the clip on screen gets a player. The others show their thumbnail. */
export function VideoClip({ isActive, ...props }: VideoClipProps) {
  const { media, contentFit, controls } = props;
  if (isActive && fileUrl(media.key)) return <PlayingClip {...props} />;
  return (
    <View style={{ flex: 1 }}>
      <Picture path={media.thumbnail} contentFit={contentFit} style={fill} />
      <PlayMark />
      {controls({ position: 0, duration: media.duration, isMuted: true, toggleMuted: () => {} })}
    </View>
  );
}

function toggleMuted(player: VideoPlayer) {
  player.muted = !player.muted;
}

function PlayingClip({ media, contentFit, controls }: Omit<VideoClipProps, "isActive">) {
  const { settings } = useStore();
  const { autoplay } = settings;
  const isFocused = useIsFocused();
  const player = useVideoPlayer(fileUrl(media.key) ?? null, (created) => {
    created.loop = true;
    created.muted = settings.muted;
    created.timeUpdateEventInterval = 0.5;
  });

  // Opening another screen or sheet on top pauses the clip.
  useEffect(() => {
    if (!isFocused) player.pause();
    else if (autoplay) player.play();
  }, [player, isFocused, autoplay]);

  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  const { muted } = useEvent(player, "mutedChange", { muted: player.muted });
  const { status, error } = useEvent(player, "statusChange", { status: player.status });
  const time = useEvent(player, "timeUpdate");

  return (
    <Pressable onPress={() => (isPlaying ? player.pause() : player.play())} style={{ flex: 1 }}>
      <Picture path={media.thumbnail} contentFit={contentFit} style={fill} />
      <VideoView
        player={player}
        nativeControls={false}
        contentFit={contentFit}
        pointerEvents="none"
        style={fill}
      />
      {!isPlaying && status === "readyToPlay" && <PlayMark />}
      {status === "error" && (
        <Pill style={{ top: 12, left: 12 }} text={error?.message ?? "Can’t play this video"} />
      )}
      {controls({
        position: time?.currentTime ?? 0,
        duration: media.duration || player.duration,
        isMuted: muted,
        toggleMuted: () => toggleMuted(player),
      })}
    </Pressable>
  );
}

export const InlineControls = ({ clip }: { clip: Clip }) => (
  <>
    <Pill
      style={{ bottom: 12, left: 12 }}
      text={`${formatDuration(clip.position)} / ${formatDuration(clip.duration)}`}
    />
    <View style={{ position: "absolute", right: 16, bottom: 14 }}>
      <MuteButton clip={clip} />
    </View>
  </>
);

export const VideoProgress = ({ clip }: { clip: Clip }) => (
  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
    <Time seconds={clip.position} />
    <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.3)" }}>
      <View
        style={{
          width: `${clip.duration ? Math.min(clip.position / clip.duration, 1) * 100 : 0}%`,
          height: 4,
          borderRadius: 2,
          backgroundColor: "#ffffff",
        }}
      />
    </View>
    <Time seconds={clip.duration} />
    <MuteButton clip={clip} />
  </View>
);

const Time = ({ seconds }: { seconds: number }) => (
  <Text
    style={{ fontSize: 12, fontWeight: "600", color: "#ffffff", fontVariant: ["tabular-nums"] }}
  >
    {formatDuration(seconds)}
  </Text>
);

const MuteButton = ({ clip }: { clip: Clip }) => (
  <Pressable onPress={clip.toggleMuted} hitSlop={12}>
    <SymbolView
      name={clip.isMuted ? "speaker.slash.fill" : "speaker.wave.2.fill"}
      size={20}
      tintColor="#ffffff"
    />
  </Pressable>
);

export const PlayMark = () => (
  <View pointerEvents="none" style={{ ...fill, alignItems: "center", justifyContent: "center" }}>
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
