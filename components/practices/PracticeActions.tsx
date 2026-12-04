import { AppButton, type AppButtonProps } from "@/components/shared/AppButton";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { Check, CirclePlus } from "lucide-react-native";

export type PracticeActionsProps = {
  onAddCheckIn?: () => void;
  onFinish?: () => void;
};

// Always in the same order: title, description, button. Title and description
// are optional. Only used here.
const ActionBlock = ({
  title,
  description,
  ...buttonProps
}: AppButtonProps & { title?: string; description: string }) => (
  <Box className="gap-3">
    <Box className="gap-1">
      {title && (
        <Text size="lg" bold className="text-foreground">
          {title}
        </Text>
      )}
      <Text className="text-muted-foreground">{description}</Text>
    </Box>

    <AppButton {...buttonProps} />
  </Box>
);

// What a farmer can do on an active practice: check in, or finish it.
export const PracticeActions = ({
  onAddCheckIn,
  onFinish,
}: PracticeActionsProps) => (
  <Box className="gap-6">
    <ActionBlock
      description="Most farmers check in about once a month, and any time they add more mulch. It's up to you."
      text="Add a check-in"
      icon={CirclePlus}
      onPress={onAddCheckIn}
    />

    <Box className="h-px bg-border" />

    <ActionBlock
      title="Done with this practice?"
      description="Harvested, or stopped? Finish it here instead of adding a check-in. You can't add check-ins after."
      text="Finish this practice"
      theme="secondary"
      icon={Check}
      outline
      onPress={onFinish}
    />
  </Box>
);
