import { useMutation } from "@tanstack/react-query";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Text } from "react-native";
import { PostGrid } from "@/components/post-grid";
import { orpc, queryClient } from "@/data/api";
import { plural } from "@/data/format";
import { dropTagFilter } from "@/data/store";
import { useTags } from "@/data/tags";
import { useTheme } from "@/theme";

export default function TagScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tags } = useTags();
  const tag = tags.find((entry) => entry.id === id);

  const deleteTag = useMutation(
    orpc.tag.delete.mutationOptions({
      onSuccess: (_, { id }) => {
        dropTagFilter(id);
        queryClient.invalidateQueries();
      },
    }),
  );

  return (
    <>
      <PostGrid
        source={`tag:${id}`}
        header={(total) => (
          <Text
            style={{
              paddingHorizontal: 16,
              paddingBottom: 14,
              fontSize: 15,
              color: theme.secondary,
            }}
          >
            {total === undefined ? " " : plural(total, "post")}
          </Text>
        )}
      />
      <Stack.Screen options={{ title: tag?.name ?? "", headerLargeTitleEnabled: true }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="ellipsis">
          <Stack.Toolbar.MenuAction
            icon="trash"
            destructive
            subtitle="Its items stay in your library"
            onPress={() =>
              deleteTag.mutate({ id, moveTo: null }, { onSuccess: () => router.back() })
            }
          >
            Delete tag
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
    </>
  );
}
