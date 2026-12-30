import { Button, Circle, HStack, Image, RNHostView, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import {
  buttonStyle,
  contentShape,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  monospacedDigit,
  padding,
  shapes,
} from "@expo/ui/swift-ui/modifiers";
import { router } from "expo-router";
import { View } from "react-native";

import { platformNames, watchSubtitle } from "@/data/format";
import type { CollectionNode } from "@/data/queries";
import type { Profile, Scene, Tag, WatchItem } from "@/data/types";
import { useTheme } from "@/theme";

import { SceneImage } from "./scene-image";

type RowProps = {
  children: React.ReactNode;
  onPress: () => void;
  count?: number;
  /** Replaces the chevron. Null shows nothing. */
  accessory?: React.ReactNode;
  level?: number;
};

export function Row({ children, onPress, count, accessory, level = 0 }: RowProps) {
  const theme = useTheme();
  return (
    <Button onPress={onPress} modifiers={[buttonStyle("plain")]}>
      <HStack
        spacing={12}
        modifiers={[padding({ leading: level * 26 }), contentShape(shapes.rectangle())]}
      >
        {children}
        <Spacer />
        {count !== undefined && (
          <Text modifiers={[foregroundStyle(theme.secondary), monospacedDigit()]}>
            {String(count)}
          </Text>
        )}
        {accessory === undefined ? (
          <Image systemName="chevron.right" size={13} color={theme.secondary} />
        ) : (
          accessory
        )}
      </HStack>
    </Button>
  );
}

type AccessoryProps = { accessory?: React.ReactNode; onPress?: () => void };

export const CollectionRow = ({
  collection,
  count,
  onPress = () => router.push({ pathname: "/collection/[id]", params: { id: collection.id } }),
  ...props
}: { collection: CollectionNode; count: number } & AccessoryProps) => (
  <Row onPress={onPress} count={count} level={collection.level} {...props}>
    <Image systemName="folder.fill" size={18} color={collection.color} />
    <Text modifiers={[lineLimit(1)]}>{collection.label}</Text>
  </Row>
);

export const TagRow = ({
  tag,
  count,
  onPress = () => router.push({ pathname: "/tag/[id]", params: { id: tag.id } }),
  ...props
}: { tag: Tag; count: number } & AccessoryProps) => (
  <Row onPress={onPress} count={count} {...props}>
    <Circle modifiers={[foregroundStyle(tag.color), frame({ width: 12, height: 12 })]} />
    <Text modifiers={[lineLimit(1)]}>{tag.id}</Text>
  </Row>
);

type ThumbnailProps = { scene: Scene; width: number; height: number; radius: number };

const Thumbnail = ({ scene, width, height, radius }: ThumbnailProps) => (
  <RNHostView matchContents>
    {/* The picture must not swallow taps meant for the SwiftUI button around it. */}
    <View pointerEvents="none" style={{ width, height }}>
      <SceneImage scene={scene} style={{ flex: 1, borderRadius: radius }} />
    </View>
  </RNHostView>
);

function TwoLines({ title, subtitle }: { title: string; subtitle: string }) {
  const theme = useTheme();
  return (
    <VStack alignment="leading" spacing={2}>
      <Text modifiers={[font({ textStyle: "body", weight: "medium" }), lineLimit(1)]}>{title}</Text>
      <Text
        modifiers={[
          font({ textStyle: "subheadline" }),
          foregroundStyle(theme.secondary),
          lineLimit(1),
        ]}
      >
        {subtitle}
      </Text>
    </VStack>
  );
}

export const ProfileRow = ({ profile, count }: { profile: Profile; count: number }) => (
  <Row
    count={count}
    onPress={() => router.push({ pathname: "/profile/[id]", params: { id: profile.id } })}
  >
    <Thumbnail scene={profile.avatar} width={44} height={44} radius={22} />
    <TwoLines
      title={profile.name}
      subtitle={`@${profile.username} · ${platformNames[profile.platform]}`}
    />
  </Row>
);

export const WatchRow = ({ item }: { item: WatchItem }) => (
  <Row onPress={() => router.push({ pathname: "/watch-item/[id]", params: { id: item.id } })}>
    <Thumbnail scene={item.scene} width={item.kind === "video" ? 72 : 34} height={48} radius={6} />
    <TwoLines title={item.name} subtitle={watchSubtitle(item)} />
  </Row>
);

export const Check = ({ isOn, color }: { isOn: boolean; color: string }) => (
  <Image systemName={isOn ? "checkmark.circle.fill" : "circle"} size={20} color={color} />
);
