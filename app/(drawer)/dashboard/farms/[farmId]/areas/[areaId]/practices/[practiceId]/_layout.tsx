import { StackHeaderLeft } from "@/components/StackHeaderLeft";
import { Stack } from "expo-router";

export default function PracticeLayout() {
  return (
    <Stack
      screenOptions={{
        headerLeft: (props) => <StackHeaderLeft {...props} />,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Your practice" }} />
      <Stack.Screen
        name="register-check-ins"
        options={{ title: "Add a check-in" }}
      />
      <Stack.Screen
        name="clousure"
        options={{ title: "Finish your practice" }}
      />
    </Stack>
  );
}
