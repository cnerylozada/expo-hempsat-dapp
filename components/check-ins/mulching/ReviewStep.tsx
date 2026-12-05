import { FieldRow } from "@/components/shared/FieldRow";
import {
  BASELINE_EVENTS,
  MATERIAL_SOURCES,
  MATERIAL_STATES,
  MULCH_MATERIALS,
} from "@/components/practices/register-practice/mulching/models";
import {
  COVERAGE_LEVELS,
  FERTILIZER_TYPES,
  TILLAGE_TIMES,
} from "@/components/shared/models";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { View } from "react-native";
import type { RegisterMulchingCheckInInput } from "./schemas";

// Step 3, "Review": everything the farmer answered, before saving.
export const ReviewStep = ({
  values,
}: {
  values: RegisterMulchingCheckInInput;
}) => (
  <View className="gap-4">
    <Text className="text-muted-foreground">
      Once saved, this check-in can&apos;t be changed.
    </Text>

    <Box className="gap-3 rounded-xl border border-border bg-card p-4">
      <FieldRow label="Date" value={formatDate(values.checkedAt)} />
      <FieldRow
        label="Still covered"
        value={
          values.mulchRemaining === "none"
            ? "None left"
            : COVERAGE_LEVELS[values.mulchRemaining]
        }
      />
      <FieldRow label="Photos" value={`${values.photoList.length}`} />

      {values.addedMulch && values.mulchAddedAt && values.material && (
        <>
          <FieldRow label="Added" value={formatDate(values.mulchAddedAt)} />
          <FieldRow
            label="Material"
            value={
              values.material === "other"
                ? (values.materialOther ?? "")
                : MULCH_MATERIALS[values.material]
            }
          />
          {values.materialState && (
            <FieldRow
              label="State"
              value={MATERIAL_STATES[values.materialState]}
            />
          )}
          {values.source && (
            <FieldRow
              label="Source"
              value={
                values.source === "brought_in"
                  ? (values.sourceDescription ?? "")
                  : MATERIAL_SOURCES[values.source]
              }
            />
          )}
          <FieldRow label="Amount" value={`${values.mulchAmountInKg} kg`} />
        </>
      )}
      {!values.addedMulch && <FieldRow label="Added" value="No mulch added" />}

      {values.events.includes("none") && (
        <FieldRow label="Since last check-in" value={BASELINE_EVENTS.none} />
      )}
      {values.cropPlanted && values.plantedAt && (
        <FieldRow label="Planted" value={formatDate(values.plantedAt)} />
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
    </Box>
  </View>
);
