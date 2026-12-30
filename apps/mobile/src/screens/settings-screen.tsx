import {
  Button,
  Form,
  Label,
  LabeledContent,
  ProgressView,
  Section,
  Text,
  Toggle,
} from "@expo/ui/swift-ui";

import { type Option, Segments, SwiftScreen } from "@/components/swift-host";
import { setSettings, setSignedIn, useLibrary } from "@/data/store";
import type { Settings } from "@/data/types";
import { useFakeJob } from "@/hooks/use-fake-job";

const appearances: Option<Settings["appearance"]>[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function SettingsScreen() {
  const { settings } = useLibrary();
  return (
    <SwiftScreen>
      <Form>
        <Section>
          <LabeledContent label="Signed in as">
            <Text>you@example.com</Text>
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
          <SyncButton name="Movies & TV" />
          <SyncButton name="Anime" />
          <SyncButton name="YouTube" />
        </Section>
        <Section>
          <Button role="destructive" label="Sign out" onPress={() => setSignedIn(false)} />
        </Section>
      </Form>
    </SwiftScreen>
  );
}

function SyncButton({ name }: { name: string }) {
  const { status, start } = useFakeJob();
  if (status === "running") {
    return (
      <LabeledContent label={`Syncing ${name}`}>
        <ProgressView />
      </LabeledContent>
    );
  }
  return (
    <Button onPress={start}>
      <Label
        title={status === "done" ? `${name} synced` : `Sync ${name}`}
        systemImage={status === "done" ? "checkmark" : "arrow.triangle.2.circlepath"}
      />
    </Button>
  );
}
