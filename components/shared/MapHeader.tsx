import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { ArrowLeft } from "lucide-react-native";
import { TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type MapHeaderProps = {
  title: string;
  onBack: () => void;
};

// Floats over a full-screen MapView: a back button on the left and a
// centered title pill, both clear of the status bar. Shared by
// BoundaryDrawingMap (drawing a boundary) and FarmBoundaryViewer (viewing one).
export const MapHeader = ({ title, onBack }: MapHeaderProps) => {
  const { top } = useSafeAreaInsets();

  return (
    <View className="absolute inset-x-3" style={{ top: top }}>
      <TouchableOpacity
        onPress={onBack}
        className="absolute left-0 z-10 h-10 w-10 items-center justify-center rounded-full border border-border bg-background/75"
      >
        <Icon as={ArrowLeft} size="lg" className="text-foreground" />
      </TouchableOpacity>

      <View className="flex-row justify-center">
        <View className="h-10 items-center justify-center rounded-full border border-border bg-background/75 px-4">
          <Text bold size="sm" className="text-foreground">
            {title}
          </Text>
        </View>
      </View>
    </View>
  );
};
