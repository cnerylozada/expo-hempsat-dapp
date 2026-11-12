import { PRACTICE_COLORS } from "@/components/shared/models";
import {
  BottomSheetBackdrop,
  BottomSheetContent,
  BottomSheetDragIndicator,
  BottomSheetPortal,
} from "@/components/ui/bottomsheet";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import Ionicons from "@expo/vector-icons/Ionicons";
import { cssInterop } from "nativewind";
import { PRACTICES, WHY_THESE_PRACTICES } from "./utils";

cssInterop(Ionicons, {
  className: { target: "style", nativeStyleToProp: { color: true } },
});

export type WhyPracticesSheetProps = {
  onClose: () => void;
};

// Same setup as PracticeInfoSheet: render it once in the screen, inside its own
// <BottomSheet ref>, and open it with ref.open().
export const WhyPracticesSheet = ({ onClose }: WhyPracticesSheetProps) => (
  <BottomSheetPortal
    snapPoints={["85%"]}
    backdropComponent={BottomSheetBackdrop}
  >
    <BottomSheetDragIndicator />
    <BottomSheetContent className="gap-4 pb-6">
      <Box className="flex-row items-center justify-between">
        <Box className="flex-row items-center gap-2">
          {PRACTICES.map((practice) => (
            <Box
              key={practice.id}
              className="h-3 w-3 rounded"
              style={{ backgroundColor: PRACTICE_COLORS[practice.id] }}
            />
          ))}
        </Box>
        <Pressable
          onPress={onClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close"
        >
          <Ionicons name="close" size={22} className="text-muted-foreground" />
        </Pressable>
      </Box>

      <Text size="xl" bold className="text-foreground">
        Why these {PRACTICES.length} practices?
      </Text>
      <Text className="text-muted-foreground">
        We chose the ones that work for almost any farm, anywhere.
      </Text>

      <Box className="gap-3">
        {WHY_THESE_PRACTICES.map((reason) => (
          <Box
            key={reason.title}
            className="flex-row items-center gap-3 rounded-xl border border-border bg-card p-4"
          >
            <Box className="rounded-full bg-primary/10 p-3">
              <Ionicons name={reason.icon} size={22} className="text-primary" />
            </Box>
            <Box className="flex-1 gap-0.5">
              <Text bold className="text-foreground">
                {reason.title}
              </Text>
              <Text size="sm" className="text-muted-foreground">
                {reason.description}
              </Text>
            </Box>
          </Box>
        ))}
      </Box>
    </BottomSheetContent>
  </BottomSheetPortal>
);
