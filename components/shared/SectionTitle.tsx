import { Icon } from "@/components/ui/icon";
import { type LucideIcon } from "lucide-react-native";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

type IconName = LucideIcon;

export type SectionTitleProps = {
  title: string;
  icon?: IconName; // omit for a plain text title
};

export const SectionTitle = ({ title, icon }: SectionTitleProps) => (
  <Box className="flex-row items-center gap-2 border-b border-border pb-2">
    {icon && <Icon as={icon} size="md" className="text-primary" />}
    <Text size="lg" bold className="text-foreground">
      {title}
    </Text>
  </Box>
);
