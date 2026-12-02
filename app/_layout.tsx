import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import "@/global.css";
import { AppProviders } from "@/providers/AppProviders";
import { DarkTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";

export default function RootLayout() {
  return (
    // Required by @gorhom/bottom-sheet (see components/ui/bottomsheet) — its
    // pan gestures are inert without a GestureHandlerRootView above them.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProviders>
        <GluestackUIProvider mode="dark">
          <ThemeProvider value={DarkTheme}>
            <StatusBar style="light" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(drawer)" />
            </Stack>
          </ThemeProvider>
        </GluestackUIProvider>
      </AppProviders>
    </GestureHandlerRootView>
  );
}
