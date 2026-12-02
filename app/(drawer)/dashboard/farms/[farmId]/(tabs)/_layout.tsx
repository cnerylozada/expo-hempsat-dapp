import { Icon } from "@/components/ui/icon";
import { Cloud, Flower } from "lucide-react-native";
import { ScreenLayout } from "@/components/ScreenLayout";
import { Tabs } from "expo-router";

export default function Layout() {
  return (
    <Tabs
      screenLayout={ScreenLayout}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "My Farm",
          tabBarIcon: ({ color }) => (
            <Icon size="xl" as={Flower} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="conditions"
        options={{
          title: "Conditions",
          tabBarIcon: ({ color }) => (
            <Icon size="xl" as={Cloud} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
