import { FERTILIZER_TYPES } from "@/components/shared/models";
import { COVERAGE_LEVELS } from "@/components/shared/models";
import { FieldRow } from "@/components/shared/FieldRow";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { CROPS } from "@/server/models/farms";
import { View } from "react-native";
import {
  BASELINE_EVENTS,
  MATERIAL_SOURCES,
  MATERIAL_STATES,
  MULCH_MATERIALS,
} from "./models";
import type { RegisterPracticeInput } from "./schemas";

export const ReviewAndSignStep = ({
  values,
}: {
  values: RegisterPracticeInput;
}) => (
  <View className="gap-6">
    <Box className="gap-3 rounded-xl border border-border bg-card p-4">
      <FieldRow label="Crop" value={CROPS[values.crop]} />
      <FieldRow
        label="Planted"
        value={values.plantedAt ? formatDate(values.plantedAt) : "Not yet"}
      />
      <FieldRow label="Applied" value={formatDate(values.startedAt)} />
      <FieldRow
        label="Material"
        value={
          values.material === "other"
            ? (values.materialOther ?? "")
            : MULCH_MATERIALS[values.material]
        }
      />
      <FieldRow label="State" value={MATERIAL_STATES[values.materialState]} />
      <FieldRow
        label="Source"
        value={
          values.source === "brought_in"
            ? (values.sourceDescription ?? "")
            : MATERIAL_SOURCES[values.source]
        }
      />
      <FieldRow label="Amount" value={`${values.mulchAmountInKg} kg`} />
      <FieldRow label="Coverage" value={COVERAGE_LEVELS[values.coverage]} />
      <FieldRow label="Photos" value={`${values.photoList.length}`} />
      {values.baselineEvents.includes("none") && (
        <FieldRow label="Since baseline" value={BASELINE_EVENTS.none} />
      )}
      {values.fertilizer && (
        <FieldRow
          label="Chemical fertilizer"
          value={`${
            values.fertilizer.type === "other"
              ? values.fertilizer.other
              : FERTILIZER_TYPES[values.fertilizer.type]
          }, ${values.fertilizer.amountInKg} kg`}
        />
      )}
    </Box>
  </View>
);
