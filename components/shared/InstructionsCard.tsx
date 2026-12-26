import { Icon } from "@/components/ui/icon";
import { Info, type LucideIcon } from "lucide-react-native";
import { CardContainer } from "@/components/shared/CardContainer";
import { ReasonRow, type ReasonRowProps } from "@/components/shared/ReasonRow";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

type IconName = LucideIcon;

export type InstructionsCardProps = {
  title: string;
  /** A text is a numbered row; a reason has its own icon and title. */
  items: (string | ReasonRowProps)[];
  icon?: IconName;
};

export function InstructionsCard({
  title,
  items,
  icon = Info,
}: InstructionsCardProps) {
  return (
    <CardContainer>
      <Box className="gap-4 p-4">
        <Box className="flex-row items-center gap-2">
          <Icon as={icon} size="md" className="text-primary" />
          <Text bold className="text-foreground">
            {title}
          </Text>
        </Box>

        <Box className="gap-3">
          {items.map((item, index) =>
            typeof item !== "string" ? (
              <ReasonRow key={index} {...item} />
            ) : (
              <Box key={index} className="flex-row items-start gap-3">
                <Box className="h-5 w-5 items-center justify-center rounded-full bg-muted">
                  <Text size="xs" bold className="text-muted-foreground">
                    {index + 1}
                  </Text>
                </Box>
                <Text size="sm" className="flex-1 text-muted-foreground">
                  {item}
                </Text>
              </Box>
            ),
          )}
        </Box>
      </Box>
    </CardContainer>
  );
}
