import { Icon } from "@/components/ui/icon";
import {
  Calendar,
  ChevronRight,
  Leaf,
  Maximize,
  type LucideIcon,
} from "lucide-react-native";
import {
  formatArea,
  formatDate,
  polygonAreaInSquareMeters,
} from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { IAreaSummary } from "@/server/models/farms";

const Stat = ({ icon, text }: { icon: LucideIcon; text: string }) => (
  <Box className="flex-row items-center gap-1.5 rounded-full bg-muted px-2.5 py-1">
    <Icon as={icon} size="sm" className="text-muted-foreground" />
    <Text size="xs" className="text-foreground">
      {text}
    </Text>
  </Box>
);

export const AreaCard = ({
  areaSummary,
  onPress,
}: {
  areaSummary: IAreaSummary;
  onPress?: () => void;
}) => {
  const { name, description, boundaries, createdAt } = areaSummary;

  return (
    <Pressable
      onPress={onPress}
      className="overflow-hidden rounded-xl border border-border bg-card active:opacity-70"
    >
      <Box className="h-1.5 bg-primary" />

      <Box className="gap-3 p-4">
        <Box className="flex-row items-center gap-4">
          <Box className="rounded-full bg-primary/10 p-3">
            <Icon as={Leaf} size="lg" className="text-primary" />
          </Box>

          <Box className="flex-1 gap-0.5">
            <Text bold numberOfLines={1} className="text-foreground">
              {name}
            </Text>
            {!!description && (
              <Text
                size="sm"
                numberOfLines={2}
                className="text-muted-foreground"
              >
                {description}
              </Text>
            )}
          </Box>

          <Icon as={ChevronRight} size="md" className="text-muted-foreground" />
        </Box>

        <Box className="flex-row flex-wrap gap-2">
          <Stat
            icon={Maximize}
            text={formatArea(polygonAreaInSquareMeters(boundaries))}
          />
          <Stat icon={Calendar} text={formatDate(createdAt)} />
        </Box>
      </Box>
    </Pressable>
  );
};
