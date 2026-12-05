import { BASELINE_EVENTS } from "@/components/practices/register-practice/mulching/models";
import { FieldRow } from "@/components/shared/FieldRow";
import {
  COVERAGE_LEVELS,
  FERTILIZER_TYPES,
  TILLAGE_TIMES,
} from "@/components/shared/models";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { View } from "react-native";
import { END_REASONS } from "./models";
import type { ClousureInput } from "./schemas";

// Step 3, "Review & sign": everything the farmer answered, before finishing.
export const ReviewStep = ({ values }: { values: ClousureInput }) => (
  <View className="gap-4">
    <Text className="text-muted-foreground">
      Once finished, this practice can&apos;t be changed and you can&apos;t add
      more check-ins.
    </Text>

    <Box className="gap-3 rounded-xl border border-border bg-card p-4">
      <FieldRow label="Ended" value={formatDate(values.finishedAt)} />
      <FieldRow label="Why" value={END_REASONS[values.endReason].label} />

      {values.harvested && values.harvestAt ? (
        <FieldRow
          label="Harvest"
          value={`${formatDate(values.harvestAt)}, ${values.harvestAmountInKg} kg`}
        />
      ) : (
        <FieldRow label="Harvest" value="Nothing harvested" />
      )}

      {values.events.includes("none") && (
        <FieldRow label="Since last check-in" value={BASELINE_EVENTS.none} />
      )}
      {values.events.includes("burning") && (
        <FieldRow label="Since last check-in" value={BASELINE_EVENTS.burning} />
      )}
      {values.tillage && (
        <FieldRow
          label={BASELINE_EVENTS.tillage}
          value={`${formatDate(values.tillage.at)}, ${TILLAGE_TIMES[values.tillage.times]} ${values.tillage.times === 1 ? "time" : "times"}, ${COVERAGE_LEVELS[values.tillage.area]}`}
        />
      )}
      {values.fertilizer && (
        <FieldRow
          label={BASELINE_EVENTS.fertilizer}
          value={`${formatDate(values.fertilizer.at)}, ${
            values.fertilizer.type === "other"
              ? values.fertilizer.other
              : FERTILIZER_TYPES[values.fertilizer.type]
          }, ${values.fertilizer.amountInKg} kg`}
        />
      )}

      <FieldRow label="Photos" value={`${values.photoList.length}`} />
    </Box>
  </View>
);
