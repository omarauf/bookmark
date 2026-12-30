import { Button, SecureField, Text, TextField, useNativeState, VStack } from "@expo/ui/swift-ui";
import {
  autocorrectionDisabled,
  background,
  buttonStyle,
  controlSize,
  disabled,
  font,
  foregroundStyle,
  frame,
  keyboardType,
  padding,
  shapes,
  textContentType,
  textInputAutocapitalization,
} from "@expo/ui/swift-ui/modifiers";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { SceneImage } from "@/components/scene-image";
import { SwiftInline } from "@/components/swift-host";
import { setSignedIn } from "@/data/store";
import type { Scene } from "@/data/types";
import { useTheme } from "@/theme";

const collage: Scene[] = [
  "arches",
  "sunset",
  "plate",
  "mountains",
  "portrait",
  "plant",
  "sea",
  "desk",
  "city",
];

export function SignInScreen() {
  const theme = useTheme();
  const emailText = useNativeState("");
  const passwordText = useNativeState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const field = [
    padding({ horizontal: 18, vertical: 15 }),
    background(theme.fill, shapes.roundedRectangle({ cornerRadius: 16 })),
  ];

  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentInsetAdjustmentBehavior="never"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: theme.background }}
    >
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {collage.map((scene) => (
          <SceneImage
            key={scene}
            scene={scene}
            style={{
              width: "33.333%",
              aspectRatio: 1,
              borderWidth: 1,
              borderColor: theme.background,
            }}
          />
        ))}
      </View>
      <SwiftInline>
        <VStack alignment="leading" spacing={14} modifiers={[padding({ all: 24 })]}>
          <Text modifiers={[font({ textStyle: "largeTitle", weight: "bold" })]}>Welcome back</Text>
          <TextField
            text={emailText}
            placeholder="Email"
            onTextChange={setEmail}
            modifiers={[
              keyboardType("email-address"),
              textContentType("emailAddress"),
              textInputAutocapitalization("never"),
              autocorrectionDisabled(),
              ...field,
            ]}
          />
          <SecureField
            text={passwordText}
            placeholder="Password"
            onTextChange={setPassword}
            modifiers={[textContentType("password"), ...field]}
          />
          <Button
            onPress={() => setSignedIn(true)}
            modifiers={[
              buttonStyle("borderedProminent"),
              controlSize("large"),
              disabled(!email.trim() || !password),
            ]}
          >
            <Text
              modifiers={[
                font({ weight: "semibold" }),
                foregroundStyle(theme.onTint),
                frame({ maxWidth: Infinity }),
              ]}
            >
              Sign in
            </Text>
          </Button>
        </VStack>
      </SwiftInline>
    </ScrollView>
  );
}
