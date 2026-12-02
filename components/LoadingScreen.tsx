import { Spinner } from "@/components/ui/spinner";
import { View } from "react-native";

export const LoadingScreen = () => (
  <View className="flex-1 justify-center items-center">
    <Spinner size="large" />
  </View>
);
