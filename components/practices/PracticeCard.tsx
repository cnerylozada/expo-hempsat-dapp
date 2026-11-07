import { PRACTICE_COLORS, TILLAGE_PRACTICES } from "@/components/shared/models";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { CROPS } from "@/server/models/farms";
import { IPracticeSummary } from "@/server/models/practices";
import Ionicons from "@expo/vector-icons/Ionicons";
import { cssInterop } from "nativewind";
import { PracticeLabel } from "./PracticeLabel";
import { PRACTICES } from "./utils";

cssInterop(Ionicons, {
  className: { target: "style", nativeStyleToProp: { color: true } },
});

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
      <Box className="flex-row items-center justify-between">
        <PracticeLabel name={practice.name} color={PRACTICE_COLORS[type]} />

        {isActive && (
          <Box className="flex-row items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1">
            <Box className="h-2 w-2 rounded-full bg-primary" />
            <Text size="xs" bold className="text-primary">
              In progress
            </Text>
          </Box>
        )}
      </Box>

      <Box className="gap-1">
        <Text size={isActive ? "2xl" : "xl"} bold className="text-foreground">
          {crop}
        </Text>
        <Text size="sm" className="text-muted-foreground">
          {period} · {tillage}
        </Text>
      </Box>
    </>
  );

  // An active card is highlighted; any card is pressable only when it has onPress.
  const surface = `rounded-2xl border p-4 ${
    isActive ? "border-primary bg-primary/10" : "border-border bg-card"
  }`;

  if (!onPress) return <Box className={`gap-3 ${surface}`}>{content}</Box>;

  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center gap-3 active:opacity-70 ${surface}`}
    >
      <Box className="flex-1 gap-3">{content}</Box>
      {/* An active card has its "In progress" pill on the right instead. */}
      {!isActive && (
        <Ionicons
          name="chevron-forward"
          size={18}
          className="text-muted-foreground"
        />
      )}
    </Pressable>
  );
};
