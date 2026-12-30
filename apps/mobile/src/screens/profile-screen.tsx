import { Stack, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { OrganizeButton } from "@/components/organize-button";
import { PostGrid } from "@/components/post-grid";
import { Avatar } from "@/components/scene-image";
import { platformNames, plural } from "@/data/format";
import { postsFrom } from "@/data/queries";
import { marksOf, setMarks, useLibrary } from "@/data/store";
import { useTheme } from "@/theme";

export function ProfileScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const library = useLibrary();
  const profile = library.profiles.find((entry) => entry.id === id);
  if (!profile) return null;

  const posts = postsFrom(library, `profile:${id}`);
  const { favorite } = marksOf(library.marks, id);

  return (
    <>
      <PostGrid
        posts={posts}
        source={`profile:${id}`}
        header={
          <View style={{ padding: 16, gap: 14 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
              <Avatar scene={profile.avatar} size={84} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text selectable style={{ fontSize: 22, fontWeight: "700", color: theme.text }}>
                  {profile.name}
                </Text>
                <Text selectable style={{ fontSize: 15, color: theme.secondary }}>
                  @{profile.username} · {platformNames[profile.platform]}
                </Text>
                <Text style={{ fontSize: 14, color: theme.text }}>
                  {plural(posts.length, "saved post")}, {profile.taggedCount} tagged in
                </Text>
              </View>
            </View>
            <OrganizeButton id={id} />
          </View>
        }
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon={favorite ? "heart.fill" : "heart"}
          tintColor={favorite ? theme.heart : undefined}
          onPress={() => setMarks(id, { favorite: !favorite })}
        />
      </Stack.Toolbar>
    </>
  );
}
