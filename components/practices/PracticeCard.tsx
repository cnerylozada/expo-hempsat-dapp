import { Icon } from "@/components/ui/icon";
import { ChevronRight } from "lucide-react-native";
import { PRACTICE_COLORS, TILLAGE_PRACTICES } from "@/components/shared/models";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { CROPS } from "@/server/models/farms";
import { IPracticeSummary } from "@/server/models/practices";
import { PracticeLabel } from "./PracticeLabel";
import { PRACTICES } from "./utils";

export type PracticeCardProps = {
  // Only what the card draws, so the detail screen can pass its IPractice too.
  practiceSummary: Pick<
    IPracticeSummary,
    "type" | "crop" | "startedAt" | "finishedAt" | "tillagePractice"
  >;
  // Without it the card is display only: no button, no chevron.
  onPress?: () => void;
};

export const PracticeCard = ({
  practiceSummary,
  onPress,
}: PracticeCardProps) => {
  const { type, startedAt, finishedAt, tillagePractice } = practiceSummary;
  const practice = PRACTICES.find((p) => p.id === type);
  // A type the app doesn't know yet has nothing to draw.
  if (!practice) return null;

  const crop = CROPS[practiceSummary.crop];
  const period = `Practice started ${formatDate(startedAt)} · ${
    finishedAt
      ? `Practice finished ${formatDate(finishedAt)}`
      : "Practice not finished yet"
  }`;
  const tillage = TILLAGE_PRACTICES[tillagePractice].label;
  const isActive = finishedAt === null;

  const content = (
    <>
      {/* A tab stuck to the top right corner. On its own row, so a long name
          never runs under it. */}
      {isActive && (
        <Box className="flex-row items-center gap-2 self-end rounded-bl-xl bg-primary px-3 py-1">
          <Box className="h-2 w-2 rounded-full bg-primary-foreground" />
          <Text size="xs" bold className="text-primary-foreground">
            In progress
          </Text>
        </Box>
      )}

      <Box
        className={`flex-row items-center gap-3 ${
          isActive ? "px-4 pb-4 pt-2" : "p-4"
        }`}
      >
        <Box className="flex-1 gap-3">
          <PracticeLabel name={practice.name} color={PRACTICE_COLORS[type]} />

          <Box className="gap-1">
            <Text
              size={isActive ? "2xl" : "xl"}
              bold
              className="text-foreground"
            >
              {crop}
            </Text>
            <Text size="sm" className="text-muted-foreground">
              {period} · {tillage}
            </Text>
          </Box>
        </Box>

        {/* An active card already stands out with its tab and border. */}
        {onPress && !isActive && (
          <Icon as={ChevronRight} size="md" className="text-muted-foreground" />
        )}
      </Box>
    </>
  );

  // An active card is highlighted; any card is pressable only when it has onPress.
  const surface = `overflow-hidden rounded-2xl border ${
    isActive ? "border-primary bg-primary/10" : "border-border bg-card"
  }`;

  if (!onPress) return <Box className={surface}>{content}</Box>;

  return (
    <Pressable onPress={onPress} className={`active:opacity-70 ${surface}`}>
      {content}
    </Pressable>
  );
};
