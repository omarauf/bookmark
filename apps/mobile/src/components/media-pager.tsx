import { useState } from "react";
import { FlatList, View } from "react-native";

import type { NormalizedMedia } from "@/data/types";

import { Picture } from "./picture";
import { Pill } from "./pill";
import { InlineControls, VideoClip } from "./video-clip";

type MediaPagerProps = {
  media: NormalizedMedia[];
  width: number;
  isActive: boolean;
  counterTop?: number;
};

/** A post's pictures and videos, side by side. Fills the height of its parent. */
export function MediaPager({ media, width, isActive, counterTop = 12 }: MediaPagerProps) {
  const [index, setIndex] = useState(0);
  if (media.length === 0) return <Picture style={{ flex: 1 }} />;

  return (
    <>
      <FlatList
        horizontal
        pagingEnabled
        data={media}
        keyExtractor={(entry, position) => `${position}-${entry.key}`}
        scrollEnabled={media.length > 1}
        showsHorizontalScrollIndicator={false}
        extraData={isActive}
        onMomentumScrollEnd={({ nativeEvent }) =>
          setIndex(Math.round(nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item, index: position }) => (
          <View style={{ width, height: "100%" }}>
            {item.type === "video" ? (
              <VideoClip
                media={item}
                isActive={isActive && position === index}
                contentFit="contain"
                controls={(clip) => <InlineControls clip={clip} />}
              />
            ) : (
              <Picture path={item.key} contentFit="contain" style={{ flex: 1 }} />
            )}
          </View>
        )}
      />
      {media.length > 1 && (
        <Pill style={{ top: counterTop, right: 12 }} text={`${index + 1} of ${media.length}`} />
      )}
    </>
  );
}
