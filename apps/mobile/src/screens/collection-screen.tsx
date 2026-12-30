import { Button, HStack, Image, ScrollView, Text, VStack } from "@expo/ui/swift-ui";
import { buttonStyle, controlSize, font, foregroundStyle } from "@expo/ui/swift-ui/modifiers";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Text as NativeText, View } from "react-native";

import { OtherItems } from "@/components/other-items";
import { PostGrid } from "@/components/post-grid";
import { SwiftInline } from "@/components/swift-host";
import { plural } from "@/data/format";
import { countInCollection, otherItemsFrom, postsFrom } from "@/data/queries";
import { useLibrary } from "@/data/store";
import { useTheme } from "@/theme";

export function CollectionScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const library = useLibrary();
  const collection = library.collections.find((entry) => entry.id === id);
  if (!collection) return null;

  const children = library.collections.filter((entry) => entry.parentId === id);

  return (
    <>
      <PostGrid
        posts={postsFrom(library, `collection:${id}`)}
        source={`collection:${id}`}
        header={
          <View style={{ gap: 14, paddingBottom: 14 }}>
            <NativeText style={{ paddingHorizontal: 16, fontSize: 15, color: theme.secondary }}>
              {plural(countInCollection(library, id), "item")}
            </NativeText>
            {children.length > 0 && (
              <SwiftInline style={{ marginLeft: 16 }}>
                <ScrollView axes="horizontal" showsIndicators={false}>
                  <HStack spacing={10}>
                    {children.map((child) => (
                      <Button
                        key={child.id}
                        onPress={() =>
                          router.push({ pathname: "/collection/[id]", params: { id: child.id } })
                        }
                        modifiers={[buttonStyle("bordered"), controlSize("large")]}
                      >
                        <HStack spacing={10}>
                          <Image systemName="folder.fill" size={18} color={child.color} />
                          <VStack alignment="leading">
                            <Text
                              modifiers={[
                                font({ textStyle: "subheadline", weight: "semibold" }),
                                foregroundStyle(theme.text),
                              ]}
                            >
                              {child.label}
                            </Text>
                            <Text
                              modifiers={[
                                font({ textStyle: "caption" }),
                                foregroundStyle(theme.secondary),
                              ]}
                            >
                              {plural(countInCollection(library, child.id), "item")}
                            </Text>
                          </VStack>
                        </HStack>
                      </Button>
                    ))}
                  </HStack>
                </ScrollView>
              </SwiftInline>
            )}
            <OtherItems items={otherItemsFrom(library, "collection", id)} />
          </View>
        }
      />
      <Stack.Screen options={{ title: collection.label, headerLargeTitleEnabled: true }} />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Menu icon="ellipsis">
          <Stack.Toolbar.MenuAction
            icon="pencil"
            onPress={() => router.push({ pathname: "/edit-collection", params: { id } })}
          >
            Edit collection
          </Stack.Toolbar.MenuAction>
          <Stack.Toolbar.MenuAction
            icon="folder.badge.plus"
            onPress={() => router.push({ pathname: "/edit-collection", params: { parentId: id } })}
          >
            New collection inside
          </Stack.Toolbar.MenuAction>
        </Stack.Toolbar.Menu>
      </Stack.Toolbar>
    </>
  );
}
