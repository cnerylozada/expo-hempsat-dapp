import { AppButton } from "@/components/shared/AppButton";
import {
  COVERAGE_LEVELS,
  FERTILIZER_TYPES,
  TILLAGE_TIMES,
} from "@/components/shared/models";
import { RESIDUE_MANAGEMENT } from "@/components/areas/register-area/models";
import { FieldRow } from "@/components/shared/FieldRow";
import { StatusBanner } from "@/components/shared/StatusBanner";
import {
  formatArea,
  polygonAreaInSquareMeters,
} from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { CreateAreaInput } from "@/server/models/areas";
import { CROPS } from "@/server/models/farms";
import { Save } from "lucide-react-native";
import { View } from "react-native";

export type ReviewStepProps = {
  values: CreateAreaInput;
  onSave: () => void;
  isValid: boolean;
  isSaving: boolean;
  saveError?: string | null;
};

// Last step: what the farmer is about to save.
export function ReviewStep({
  values,
  onSave,
  isValid,
  isSaving,
  saveError,
}: ReviewStepProps) {
  return (
    <View className="gap-6">
      <Box className="gap-3 rounded-xl border border-border bg-card p-4">
        <FieldRow label="Name" value={values.name} />
        <FieldRow label="Description" value={values.description} />
        <FieldRow label="Photos" value={`${values.photoList.length}`} />
        <FieldRow
          label="Boundary"
          value={`${values.boundaries.length} points · ${formatArea(
            polygonAreaInSquareMeters(values.boundaries),
          )}`}
        />
        <FieldRow
          label="Plowing or hoeing"
          value={
            values.tillageTimes === 0 || !values.tillageArea
              ? TILLAGE_TIMES[0]
              : `${TILLAGE_TIMES[values.tillageTimes]} a year · ${COVERAGE_LEVELS[values.tillageArea].toLowerCase()}`
          }
        />
        <FieldRow
          label="Crop leftovers"
          value={RESIDUE_MANAGEMENT[values.residueManagement]}
        />
        <FieldRow
          label="Compost or manure"
          value={values.addedAmendments ? "Yes" : "No"}
        />
        <FieldRow
          label="Cover crops or beans"
          value={values.grewCoverCrops ? "Yes" : "No"}
        />
        <FieldRow
          label="Chemical fertilizer"
          value={
            values.usedFertilizer && values.fertilizerType
              ? `${values.fertilizerType === "other" ? values.fertilizerOther : FERTILIZER_TYPES[values.fertilizerType]} · ${values.fertilizerYearlyAmountInKg} kg a year`
              : "No"
          }
        />
        <FieldRow label="Crop" value={CROPS[values.crop]} />
        <FieldRow
          label="Time"
          value={`${values.yearsUnderPractice} years, ${values.monthsUnderPractice} months`}
        />
        <FieldRow label="Irrigated" value={values.irrigated ? "Yes" : "No"} />
      </Box>

      <StatusBanner
        theme="warning"
        title="Check before you save"
        description="Once saved, this area can't be changed."
      />

      {saveError && (
        <StatusBanner
          theme="error"
          title="Something went wrong"
          description={saveError}
        />
      )}

      <AppButton
        text="Save area"
        icon={Save}
        onPress={onSave}
        disabled={!isValid}
        loading={isSaving}
      />
    </View>
  );
}
