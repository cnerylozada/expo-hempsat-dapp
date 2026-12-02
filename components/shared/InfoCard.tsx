import { Icon } from "@/components/ui/icon";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

type IconName = LucideIcon;

export type InfoCardProps = {
  icon: IconName;
  label: string;
  onPress?: () => void;
};

const SURFACE =
  "flex-row items-center gap-3 rounded-xl border border-border bg-card p-3";

export function InfoCard({ icon, label, onPress }: InfoCardProps) {
  const content = (
    <>
      <Box className="rounded-full bg-primary/10 p-2">
        <Icon as={icon} size="sm" className="text-primary" />
      </Box>

      <Text size="sm" className="flex-1 text-foreground" numberOfLines={1}>
        {label}
      </Text>

      {onPress && (
        <Icon as={ChevronRight} size="md" className="text-muted-foreground" />
      )}
    </>
  );

  if (!onPress) return <Box className={SURFACE}>{content}</Box>;

  return (
    <Pressable onPress={onPress} className={`${SURFACE} active:opacity-70`}>
      {content}
    </Pressable>
  );
}
