import { StackHeaderLeft } from "@/components/StackHeaderLeft";
import { Stack } from "expo-router";

export default function AreaLayout() {
  return (
    <Stack
      screenOptions={{
        headerLeft: (props) => <StackHeaderLeft {...props} />,
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="practices" options={{ headerShown: false }} />
    </Stack>
  );
}
