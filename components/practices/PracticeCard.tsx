import { PRACTICE_COLORS, TILLAGE_PRACTICES } from "@/components/shared/models";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { CROPS } from "@/server/models/farms";
import { IPracticeSummary } from "@/server/models/practices";
import { ChevronRight } from "lucide-react-native";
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
  const { type, crop, startedAt, finishedAt, tillagePractice } =
    practiceSummary;
  const practice = PRACTICES.find((p) => p.id === type);
  // A type the app doesn't know yet has nothing to draw.
  if (!practice) return null;

  const isActive = finishedAt === null;
  const facts = [
    { label: "Started", value: formatDate(startedAt) },
    ...(finishedAt
      ? [{ label: "Finished", value: formatDate(finishedAt) }]
      : []),
    { label: "Tillage", value: TILLAGE_PRACTICES[tillagePractice].label },
  ];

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

          <Box>
            <Text
              size="2xs"
              className="uppercase tracking-wide text-muted-foreground"
            >
              Crop
            </Text>
            <Text
              size={isActive ? "2xl" : "xl"}
              bold
              className="text-foreground"
            >
              {CROPS[crop]}
            </Text>
          </Box>

          <Box className="flex-row gap-4 border-t border-border pt-3">
            {facts.map(({ label, value }) => (
              <Box key={label} className="shrink gap-1">
                <Text
                  size="2xs"
                  className="uppercase tracking-wide text-muted-foreground"
                >
                  {label}
                </Text>
                <Text size="sm" className="text-foreground">
                  {value}
                </Text>
              </Box>
            ))}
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
