import { Stack } from "expo-router";
import { PALETTE } from "@/theme";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: PALETTE.panel },
      }}
    />
  );
}
