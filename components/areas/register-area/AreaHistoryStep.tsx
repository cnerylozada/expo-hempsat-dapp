import { residueManagementOptions } from "@/components/areas/register-area/models";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import {
  fertilizerTypeOptions,
  fromYesNo,
  toYesNo,
  yesNoOptions,
} from "@/components/shared/models";
import { CreateAreaInput } from "@/server/models/areas";
import { Control, Controller, useWatch } from "react-hook-form";
import { View } from "react-native";

export type AreaHistoryStepProps = {
  control: Control<CreateAreaInput>;
};

// Step 3, "The last 3 years": what usually happened on the land before today.
export function AreaHistoryStep({ control }: AreaHistoryStepProps) {
  const usedFertilizer = useWatch({ control, name: "usedFertilizer" });
  const fertilizerType = useWatch({ control, name: "fertilizerType" });

  return (
    <View className="gap-6">
      <Controller
        control={control}
        name="residueManagement"
        render={({ field: { value, onChange }, fieldState }) => (
          <AppChipGroup
            label="After harvest, what did you usually do with crop leftovers?"
            description="Stalks, straw and leaves left after the harvest. Took them away = fed to animals, sold or used as fuel."
            options={residueManagementOptions}
            value={value}
            onChange={onChange}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <View className="gap-3">
        <Controller
          control={control}
          name="usedFertilizer"
          render={({ field: { value, onChange }, fieldState }) => (
            <AppChipGroup
              label="Did you use chemical fertilizer?"
              description="Bought in bags, like urea or NPK. Not compost or manure."
              options={yesNoOptions}
              value={toYesNo(value)}
              onChange={(answer) => onChange(fromYesNo(answer))}
              errorMessage={fieldState.error?.message}
            />
          )}
        />

        {usedFertilizer && (
          <FollowUpFields>
            <Controller
              control={control}
              name="fertilizerType"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppChipGroup
                  label="Which one?"
                  description="If you used more than one, pick the one you used most."
                  options={fertilizerTypeOptions}
                  value={value}
                  onChange={onChange}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />

            {fertilizerType === "other" && (
              <Controller
                control={control}
                name="fertilizerOther"
                render={({
                  field: { value, onChange, onBlur },
                  fieldState,
                }) => (
                  <AppTextInput
                    label="Product name"
                    placeholder="e.g. Ammonium sulfate"
                    value={value ?? ""}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    errorMessage={fieldState.error?.message}
                  />
                )}
              />
            )}

            <Controller
              control={control}
              name="fertilizerYearlyAmountInKg"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <AppNumberInput
                  label="How much a year, in kg?"
                  placeholder="0"
                  unit="kg"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />
          </FollowUpFields>
        )}
      </View>

      <Controller
        control={control}
        name="addedAmendments"
        render={({ field: { value, onChange }, fieldState }) => (
          <AppChipGroup
            label="Did you usually add compost or manure?"
            description="Or other organic matter, like bokashi."
            options={yesNoOptions}
            value={toYesNo(value)}
            onChange={(answer) => onChange(fromYesNo(answer))}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="grewCoverCrops"
        render={({ field: { value, onChange }, fieldState }) => (
          <AppChipGroup
            label="Did you usually grow cover crops or beans?"
            description="Between main crops or alongside them, like oats after harvest or beans between maize rows."
            options={yesNoOptions}
            value={toYesNo(value)}
            onChange={(answer) => onChange(fromYesNo(answer))}
            errorMessage={fieldState.error?.message}
          />
        )}
      />
    </View>
  );
}
