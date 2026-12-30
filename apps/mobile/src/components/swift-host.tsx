import { Host, type HostProps, Picker, Text } from "@expo/ui/swift-ui";
import { labelsHidden, pickerStyle, tag } from "@expo/ui/swift-ui/modifiers";

import { useTheme } from "@/theme";

/** A whole screen or sheet of SwiftUI. */
export function SwiftScreen({ children }: { children: React.ReactNode }) {
  const { tint } = useTheme();
  return (
    <Host seedColor={tint} style={{ flex: 1 }}>
      {children}
    </Host>
  );
}

/** A SwiftUI control inside React Native content. It takes the full width and its own height. */
export function SwiftInline({ style, ...props }: HostProps) {
  const { tint } = useTheme();
  return (
    // Without ignoreSafeArea the content shifts as it scrolls under the navigation bar.
    <Host
      matchContents={{ vertical: true }}
      ignoreSafeArea="all"
      seedColor={tint}
      style={[{ width: "100%" }, style]}
      {...props}
    />
  );
}

export type Option<T extends string> = { value: T; label: string };

export const PickerOptions = <T extends string>({ options }: { options: Option<T>[] }) =>
  options.map(({ value, label }) => (
    <Text key={value} modifiers={[tag(value)]}>
      {label}
    </Text>
  ));

type SegmentsProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export const Segments = <T extends string>({ options, value, onChange }: SegmentsProps<T>) => (
  <Picker
    selection={value}
    onSelectionChange={onChange}
    modifiers={[pickerStyle("segmented"), labelsHidden()]}
  >
    {PickerOptions({ options })}
  </Picker>
);
