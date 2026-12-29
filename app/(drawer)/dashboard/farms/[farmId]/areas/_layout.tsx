import { StackHeaderLeft } from "@/components/StackHeaderLeft";
import { Stack } from "expo-router";

export default function AreasLayout() {
  return (
    <Stack
      screenOptions={{
        headerLeft: (props) => <StackHeaderLeft {...props} />,
      }}
    >
      <Stack.Screen
        name="register-area"
        options={{ title: "Register your area" }}
      />
      <Stack.Screen name="[areaId]" options={{ headerShown: false }} />
    </Stack>
  );
}
