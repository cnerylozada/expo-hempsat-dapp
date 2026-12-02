import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/providers/AuthProvider";
import { Drawer } from "expo-router/drawer";
import { Briefcase, Flower, House, LogIn } from "lucide-react-native";

export default function DrawerLayout() {
  const { isAuthenticated } = useAuth();

  return (
    <Drawer>
      <Drawer.Screen
        name="home"
        options={{
          drawerLabel: "Home",
          title: "Home",
          drawerIcon: ({ color, size }) => (
            <Icon color={color} size={size} as={House} />
          ),
        }}
      />
      <Drawer.Screen
        name="login"
        options={{
          drawerLabel: "Login",
          title: "Login",
          drawerIcon: ({ color, size }) => (
            <Icon color={color} size={size} as={LogIn} />
          ),
          drawerItemStyle: { display: !!isAuthenticated ? "none" : "flex" },
        }}
      />
      <Drawer.Screen
        name="dashboard/index"
        options={{
          drawerLabel: "Dashboard",
          title: "Dashboard",
          drawerIcon: ({ color, size }) => (
            <Icon color={color} size={size} as={Briefcase} />
          ),
          drawerItemStyle: { display: !isAuthenticated ? "none" : "flex" },
        }}
      />
      <Drawer.Screen
        name="dashboard/farms"
        options={{
          headerShown: false,
          title: "Farms",
          drawerIcon: ({ color, size }) => (
            <Icon color={color} size={size} as={Flower} />
          ),
          drawerItemStyle: { display: !isAuthenticated ? "none" : "flex" },
        }}
      />
      <Drawer.Screen
        name="dashboard/identification"
        options={{
          headerShown: false,
          drawerItemStyle: { display: "none" },
        }}
      />
    </Drawer>
  );
}
