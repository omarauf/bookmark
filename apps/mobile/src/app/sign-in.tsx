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
import { useMutation } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { SwiftInline } from "@/components/swift-host";
import { authClient } from "@/data/auth";
import { useTheme } from "@/theme";

const collage: number[] = [
  require("@/assets/images/samples/arches.png"),
  require("@/assets/images/samples/sunset.png"),
  require("@/assets/images/samples/plate.png"),
  require("@/assets/images/samples/mountains.png"),
  require("@/assets/images/samples/portrait.png"),
  require("@/assets/images/samples/plant.png"),
  require("@/assets/images/samples/sea.png"),
  require("@/assets/images/samples/desk.png"),
  require("@/assets/images/samples/city.png"),
];

export default function SignInScreen() {
  const theme = useTheme();
  const emailText = useNativeState("");
  const passwordText = useNativeState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const signIn = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signIn.email({ email: email.trim(), password });
      if (error) throw new Error(error.message || "Couldn’t reach the server.");
    },
  });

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
        {collage.map((picture) => (
          <Image
            key={picture}
            source={picture}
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
            onPress={() => signIn.mutate()}
            modifiers={[
              buttonStyle("borderedProminent"),
              controlSize("large"),
              disabled(!email.trim() || !password || signIn.isPending),
            ]}
          >
            <Text
              modifiers={[
                font({ weight: "semibold" }),
                foregroundStyle(theme.onTint),
                frame({ maxWidth: Infinity }),
              ]}
            >
              {signIn.isPending ? "Signing in…" : "Sign in"}
            </Text>
          </Button>
        </VStack>
      </SwiftInline>
    </ScrollView>
  );
}
