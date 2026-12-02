import { Icon } from "@/components/ui/icon";
import { Info, type LucideIcon } from "lucide-react-native";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

type IconName = LucideIcon;

export type InstructionsCardProps = {
  title: string;
  items: string[];
  icon?: IconName;
};

export function InstructionsCard({
  title,
  items,
  icon = Info,
}: InstructionsCardProps) {
  return (
    <Box className="gap-3 rounded-xl border border-border bg-card p-4">
      <Box className="flex-row items-center gap-2">
        <Icon as={icon} size="md" className="text-primary" />
        <Text bold className="text-foreground">
          {title}
        </Text>
      </Box>

      <Box className="gap-2.5">
        {items.map((item, index) => (
          <Box key={index} className="flex-row items-start gap-2.5">
            <Box className="h-5 w-5 items-center justify-center rounded-full bg-muted">
              <Text size="xs" bold className="text-muted-foreground">
                {index + 1}
              </Text>
            </Box>
            <Text size="sm" className="flex-1 text-muted-foreground">
              {item}
            </Text>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
