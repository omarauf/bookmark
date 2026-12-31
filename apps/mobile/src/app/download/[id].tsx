import { ContentUnavailableView, List, Section, Text } from "@expo/ui/swift-ui";
import { foregroundStyle } from "@expo/ui/swift-ui/modifiers";
import { useMutation, useQuery } from "@tanstack/react-query";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Alert } from "react-native";

import { LoadState } from "@/components/load-state";
import { Row } from "@/components/rows";
import { SwiftScreen } from "@/components/swift-host";
import { type client, orpc } from "@/data/api";
import { useTheme } from "@/theme";

type Format = Awaited<ReturnType<typeof client.youtube.listFormats>>["formats"][number];

const height = ({ resolution }: Format) => Number(resolution.split("x").at(-1)) || 0;

export default function DownloadSheet() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery(orpc.youtube.listFormats.queryOptions({ input: { id } }));
  const download = useMutation(
    orpc.youtube.download.mutationOptions({
      onSuccess: () => {
        router.back();
        Alert.alert("Download started", "The server is saving it. Refresh the video to check.");
      },
    }),
  );

  // Sound is added by the server when a format has none.
  const formats = (query.data?.formats ?? [])
    .filter((format) => format.hasVideo)
    .sort((a, b) => height(b) - height(a));

  return (
    <>
      <SwiftScreen>
        {formats.length === 0 ? (
          <LoadState
            query={query}
            empty={<ContentUnavailableView title="No formats available" systemImage="film" />}
          />
        ) : (
          <List>
            <Section>
              {formats.map((format) => (
                <Row
                  key={format.formatId}
                  onPress={() => {
                    if (!download.isPending) download.mutate({ id, formatId: format.formatId });
                  }}
                  accessory={
                    <Text modifiers={[foregroundStyle(theme.secondary)]}>
                      {[
                        format.ext.toUpperCase(),
                        format.filesize && `${Math.round(format.filesize / 1_000_000)} MB`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </Text>
                  }
                >
                  <Text>{format.qualityLabel || format.resolution}</Text>
                </Row>
              ))}
            </Section>
          </List>
        )}
      </SwiftScreen>
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={() => router.back()}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
    </>
  );
}
