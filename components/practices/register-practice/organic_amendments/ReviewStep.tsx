import type { RegisterOrganicAmendmentsInput } from "./schemas";
import { FieldRow } from "@/components/shared/FieldRow";
import { COVERAGE_LEVELS, FERTILIZER_TYPES } from "@/components/shared/models";
import { formatDate } from "@/components/shared/utils";
import {
  BASELINE_EVENTS,
  MATERIAL_SOURCES,
} from "@/components/practices/register-practice/mulching/models";
import { Box } from "@/components/ui/box";
import { CROPS } from "@/server/models/farms";
import { View } from "react-native";
import { AMENDMENT_TYPES, MANURE_ANIMALS, MOISTURES } from "./models";

export const ReviewStep = ({
  values,
}: {
  values: RegisterOrganicAmendmentsInput;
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
        label="Type"
        value={
          values.amendmentType === "other"
            ? (values.amendmentOther ?? "")
            : AMENDMENT_TYPES[values.amendmentType]
        }
      />
      {values.amendmentType === "manure" && values.manureAnimal && (
        <FieldRow
          label="Animals"
          value={
            values.manureAnimal === "other"
              ? (values.manureAnimalOther ?? "")
              : MANURE_ANIMALS[values.manureAnimal]
          }
        />
      )}
      <FieldRow label="Moisture" value={MOISTURES[values.moisture]} />
      <FieldRow
        label="Source"
        value={
          values.source === "brought_in"
            ? (values.sourceDescription ?? "")
            : MATERIAL_SOURCES[values.source]
        }
      />
      <FieldRow label="Amount" value={`${values.amendmentAmountInKg} kg`} />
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
