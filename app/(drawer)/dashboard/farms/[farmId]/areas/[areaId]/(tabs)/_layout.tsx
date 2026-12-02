import { Icon } from "@/components/ui/icon";
import { Leaf, List } from "lucide-react-native";
import { ScreenLayout } from "@/components/ScreenLayout";
import { Tabs } from "expo-router";

export default function AreaLayout() {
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
          title: "My Area",
          tabBarIcon: ({ color }) => <Icon size={28} as={Leaf} color={color} />,
        }}
      />
      <Tabs.Screen
        name="practices"
        options={{
          title: "Practices",
          tabBarIcon: ({ color }) => <Icon size={28} as={List} color={color} />,
        }}
      />
    </Tabs>
  );
}
