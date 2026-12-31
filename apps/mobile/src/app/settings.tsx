import { Button, Form, Label, LabeledContent, Section, Text, Toggle } from "@expo/ui/swift-ui";
import { disabled } from "@expo/ui/swift-ui/modifiers";
import { useMutation } from "@tanstack/react-query";

import { type Option, Segments, SwiftScreen } from "@/components/swift-host";
import { orpc, queryClient } from "@/data/api";
import { authClient, useSession } from "@/data/auth";
import { setSettings, useStore } from "@/data/store";
import type { Settings } from "@/data/types";

const appearances: Option<Settings["appearance"]>[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function SettingsScreen() {
  const { settings } = useStore();
  const { email } = useSession();
  const syncImdb = useMutation(orpc.imdb.sync.mutationOptions());
  const syncAnime = useMutation(orpc.anime.sync.mutationOptions());
  const syncYoutube = useMutation(orpc.youtube.sync.mutationOptions());

  const signOut = async () => {
    await authClient.signOut();
    queryClient.clear();
  };

  return (
    <SwiftScreen>
      <Form>
        <Section>
          <LabeledContent label="Signed in as">
            <Text>{email ?? "Offline"}</Text>
          </LabeledContent>
        </Section>
        <Section title="Appearance">
          <Segments
            options={appearances}
            value={settings.appearance}
            onChange={(appearance) => setSettings({ appearance })}
          />
        </Section>
        <Section title="Playback">
          <Toggle
            label="Autoplay videos"
            isOn={settings.autoplay}
            onIsOnChange={(autoplay) => setSettings({ autoplay })}
          />
          <Toggle
            label="Start videos muted"
            isOn={settings.muted}
            onIsOnChange={(muted) => setSettings({ muted })}
          />
        </Section>
        <Section title="Entertainment">
          <SyncButton name="Movies & TV" sync={syncImdb} />
          <SyncButton name="Anime" sync={syncAnime} />
          <SyncButton name="YouTube" sync={syncYoutube} />
        </Section>
        <Section>
          <Button role="destructive" label="Sign out" onPress={signOut} />
        </Section>
      </Form>
    </SwiftScreen>
  );
}

type Sync = { isPending: boolean; isSuccess: boolean; mutate: (input: undefined) => void };

/** Starts a job on the server, which keeps running after this. */
const SyncButton = ({ name, sync }: { name: string; sync: Sync }) => (
  <Button
    onPress={() => sync.mutate(undefined)}
    modifiers={[disabled(sync.isPending || sync.isSuccess)]}
  >
    <Label
      title={sync.isSuccess ? `${name} sync started` : `Sync ${name}`}
      systemImage={sync.isSuccess ? "checkmark" : "arrow.triangle.2.circlepath"}
    />
  </Button>
);
