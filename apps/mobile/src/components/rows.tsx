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

import { platformName, watchSubtitle } from "@/data/format";
import type { Tag } from "@/data/tags";
import type { Collection, Profile, WatchItem } from "@/data/types";
import { useTheme } from "@/theme";

import { Avatar, Picture } from "./picture";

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

type Size = { width: number; height: number };
type AccessoryProps = { accessory?: React.ReactNode; onPress?: () => void };

export const CollectionRow = ({
  collection,
  isNested = true,
  onPress = () => router.push({ pathname: "/collection/[id]", params: { id: collection.id } }),
  ...props
}: { collection: Collection; isNested?: boolean } & AccessoryProps) => (
  <Row
    onPress={onPress}
    count={collection.count}
    level={isNested ? collection.level - 1 : 0}
    {...props}
  >
    <Image systemName="folder.fill" size={18} color={collection.color} />
    <Text modifiers={[lineLimit(1)]}>{collection.label}</Text>
  </Row>
);

export const TagRow = ({
  tag,
  onPress = () => router.push({ pathname: "/tag/[id]", params: { id: tag.id } }),
  ...props
}: { tag: Tag } & AccessoryProps) => (
  <Row onPress={onPress} count={tag.count} {...props}>
    <Circle modifiers={[foregroundStyle(tag.color), frame({ width: 12, height: 12 })]} />
    <Text modifiers={[lineLimit(1)]}>{tag.name}</Text>
  </Row>
);

const RowPicture = ({ width, height, children }: React.PropsWithChildren<Size>) => (
  <RNHostView matchContents>
    {/* The picture must not swallow taps meant for the SwiftUI button around it. */}
    <View pointerEvents="none" style={{ width, height }}>
      {children}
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

export const ProfileRow = ({ profile }: { profile: Profile }) => (
  <Row
    count={profile.postCount}
    onPress={() => router.push({ pathname: "/profile/[id]", params: { id: profile.id } })}
  >
    <RowPicture width={44} height={44}>
      <Avatar path={profile.avatar} size={44} />
    </RowPicture>
    <TwoLines
      title={profile.name}
      subtitle={`@${profile.username} · ${platformName(profile.platform)}`}
    />
  </Row>
);

export const WatchRow = ({ item }: { item: WatchItem }) => (
  <Row onPress={() => router.push({ pathname: "/watch-item/[id]", params: { id: item.id } })}>
    <RowPicture width={item.kind === "video" ? 72 : 34} height={48}>
      <Picture
        path={item.kind === "video" ? item.thumbnail : item.poster}
        style={{ flex: 1, borderRadius: 6 }}
      />
    </RowPicture>
    <TwoLines title={item.caption ?? item.externalId} subtitle={watchSubtitle(item)} />
  </Row>
);

export const Check = ({ isOn, color }: { isOn: boolean; color: string }) => (
  <Image systemName={isOn ? "checkmark.circle.fill" : "circle"} size={20} color={color} />
);
