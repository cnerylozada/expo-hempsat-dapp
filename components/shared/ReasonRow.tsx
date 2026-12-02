import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { LucideIcon } from "lucide-react-native";

export type ReasonRowProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  // md: a row in a list inside a card. lg: a row that is a card on its own.
  size?: "md" | "lg";
};

const SIZES = {
  md: {
    row: "items-start gap-2.5",
    circle: "h-8 w-8",
    icon: "sm",
    title: "sm",
  },
  lg: {
    row: "items-center gap-3",
    circle: "h-10 w-10",
    icon: "md",
    title: "md",
  },
} as const;

/**
 * One reason, benefit or point: an icon in a tinted circle, a bold title and a
 * muted description. It draws no card, the caller decides what holds it.
 */
export function ReasonRow({
  icon,
  title,
  description,
  size = "md",
}: ReasonRowProps) {
  const s = SIZES[size];

  return (
    <Box className={`flex-row ${s.row}`}>
      <Box
        className={`${s.circle} items-center justify-center rounded-full bg-primary/10`}
      >
        <Icon as={icon} size={s.icon} className="text-primary" />
      </Box>
      <Box className="flex-1 gap-0.5">
        <Text size={s.title} bold className="text-foreground">
          {title}
        </Text>
        <Text size="sm" className="text-muted-foreground">
          {description}
        </Text>
      </Box>
    </Box>
  );
}
