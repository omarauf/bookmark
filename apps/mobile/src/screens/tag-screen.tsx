import { router, Stack, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { OtherItems } from "@/components/other-items";
import { PostGrid } from "@/components/post-grid";
import { plural } from "@/data/format";
import { countWithTag, otherItemsFrom, postsFrom } from "@/data/queries";
import { deleteTag, useLibrary } from "@/data/store";
import { useTheme } from "@/theme";

export function TagScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const library = useLibrary();

  return (
    <>
      <PostGrid
        posts={postsFrom(library, `tag:${id}`)}
        source={`tag:${id}`}
        header={
          <View style={{ gap: 14, paddingBottom: 14 }}>
            <Text style={{ paddingHorizontal: 16, fontSize: 15, color: theme.secondary }}>
              {plural(countWithTag(library, id), "item")}
            </Text>
            <OtherItems items={otherItemsFrom(library, "tag", id)} />
          </View>
        }
      />
      <Stack.Screen options={{ title: id, headerLargeTitleEnabled: true }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="ellipsis">
          <Stack.Toolbar.MenuAction
            icon="trash"
            destructive
            subtitle="Its items stay in your library"
            onPress={() => {
              router.back();
              deleteTag(id);
            }}
          >
            Delete tag
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
    </>
  );
}
