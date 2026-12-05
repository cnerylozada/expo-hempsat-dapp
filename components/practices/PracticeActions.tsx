import { AppButton, type AppButtonProps } from "@/components/shared/AppButton";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import type { PracticeType } from "@/server/models/practices";
import { Link, useLocalSearchParams, type Href } from "expo-router";
import { Check, CirclePlus } from "lucide-react-native";

export type PracticeActionsProps = {
  type: PracticeType;
};

// Always in the same order: title, description, button. Title is optional.
// With an href the button is wrapped in a Link. Only used here.
const ActionBlock = ({
  title,
  description,
  href,
  ...buttonProps
}: AppButtonProps & { title?: string; description: string; href?: Href }) => (
  <Box className="gap-3">
    <Box className="gap-1">
      {title && (
        <Text size="lg" bold className="text-foreground">
          {title}
        </Text>
      )}
      <Text className="text-muted-foreground">{description}</Text>
    </Box>

    {href ? (
      <Link href={href} asChild>
        <AppButton {...buttonProps} />
      </Link>
    ) : (
      <AppButton {...buttonProps} />
    )}
  </Box>
);

// What a farmer can do on an active practice: check in, or finish it.
export const PracticeActions = ({ type }: PracticeActionsProps) => {
  const { farmId, areaId, practiceId } = useLocalSearchParams<{
    farmId: string;
    areaId: string;
    practiceId: string;
  }>();

  return (
    <Box className="gap-6">
      <ActionBlock
        description="Most farmers check in about once a month, and any time they add more mulch. It's up to you."
        text="Add a check-in"
        icon={CirclePlus}
        href={{
          pathname:
            "/(drawer)/dashboard/farms/[farmId]/areas/[areaId]/practices/[practiceId]/register-check-ins",
          params: { farmId, areaId, practiceId, type },
        }}
      />

      <Box className="h-px bg-border" />

      <ActionBlock
        title="Done with this practice?"
        description="Harvested, or stopped? Finish it here instead of adding a check-in. You can't add check-ins after."
        text="Finish this practice"
        theme="secondary"
        icon={Check}
        outline
        href={{
          pathname:
            "/(drawer)/dashboard/farms/[farmId]/areas/[areaId]/practices/[practiceId]/clousure",
          params: { farmId, areaId, practiceId, type },
        }}
      />
    </Box>
  );
};
