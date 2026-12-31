import { ProgressView } from "@expo/ui/swift-ui";
import { useQuery } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { LoadState } from "@/components/load-state";
import { OrganizeButton } from "@/components/organize-button";
import { Avatar } from "@/components/picture";
import { PostGrid } from "@/components/post-grid";
import { SwiftScreen } from "@/components/swift-host";
import { orpc } from "@/data/api";
import { platformName, plural } from "@/data/format";
import { useUpdateItem } from "@/data/items";
import { useTheme } from "@/theme";

export default function ProfileScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const updateItem = useUpdateItem();
  const query = useQuery(orpc.profile.get.queryOptions({ input: { id } }));
  const profile = query.data;
  if (!profile) {
    return (
      <SwiftScreen>
        <LoadState query={query} empty={<ProgressView />} />
      </SwiftScreen>
    );
  }

  const { favorite } = profile;

  return (
    <>
      <PostGrid
        source={`profile:${id}`}
        header={() => (
          <View style={{ padding: 16, gap: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
              <Avatar path={profile.avatar} size={84} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text selectable style={{ fontSize: 22, fontWeight: "700", color: theme.text }}>
                  {profile.name}
                </Text>
                <Text selectable style={{ fontSize: 15, color: theme.secondary }}>
                  @{profile.username} · {platformName(profile.platform)}
                </Text>
                <Text style={{ fontSize: 14, color: theme.text }}>
                  {plural(profile.postCount ?? 0, "saved post")}, {profile.tagCount ?? 0} tagged in
                </Text>
              </View>
            </View>
            <OrganizeButton id={id} />
          </View>
        )}
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={favorite ? "heart.fill" : "heart"}
          tintColor={favorite ? theme.heart : undefined}
          onPress={() => updateItem(profile, { favorite: !favorite })}
        />
      </Stack.Toolbar>
    </>
  );
}
