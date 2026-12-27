import {
  BASELINE_EVENTS,
  BURN_MATERIALS,
} from "@/components/practices/register-practice/mulching/models";
import { FieldRow } from "@/components/shared/FieldRow";
import {
  COVERAGE_LEVELS,
  FERTILIZER_TYPES,
  TILLAGE_TIMES,
} from "@/components/shared/models";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { END_REASONS } from "./models";
import type { ClousureInput } from "./schemas";

// Step 3, "Review & sign": everything the farmer answered, before finishing.
export const ReviewStep = ({ values }: { values: ClousureInput }) => (
  <>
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

      {values.burning && (
        <FieldRow
          label={BASELINE_EVENTS.burning}
          value={`${formatDate(values.burning.at)}, ${
            values.burning.material === "other"
              ? values.burning.other
              : BURN_MATERIALS[values.burning.material]
          }, ${COVERAGE_LEVELS[values.burning.area]}`}
        />
      )}

      <FieldRow label="Photos" value={`${values.photoList.length}`} />
    </Box>

    <StatusBanner
      theme="warning"
      title="Check before you finish"
      description="Once finished, this practice can't be changed and you can't add more check-ins."
    />
  </>
);
