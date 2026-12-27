import { cropOptions } from "@/components/areas/register-area/models";
import { TimeUnderPracticeField } from "@/components/areas/register-area/TimeUnderPracticeField";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppSelect } from "@/components/shared/AppSelect";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import {
  coverageOptions,
  fromYesNo,
  tillageTimesOptions,
  toYesNo,
  yesNoOptions,
} from "@/components/shared/models";
import { CreateAreaInput } from "@/server/models/areas";
import { Control, Controller, useWatch } from "react-hook-form";
import { View } from "react-native";

export type AreaTodayStepProps = {
  control: Control<CreateAreaInput>;
};

// Step 2, "Today": how the land is worked and used now.
export function AreaTodayStep({ control }: AreaTodayStepProps) {
  const tillageTimes = useWatch({ control, name: "tillageTimes" });

  return (
    <View className="gap-6">
      <View className="gap-3">
        <Controller
          control={control}
          name="tillageTimes"
          render={({ field: { value, onChange }, fieldState }) => (
            <AppChipGroup
              label="In a normal year, how many times do you plow or hoe?"
              description="Turning the soil by hand, animal or tractor. Planting straight into the soil without turning it = None."
              options={tillageTimesOptions}
              value={value}
              onChange={onChange}
              errorMessage={fieldState.error?.message}
            />
          )}
        />

        {tillageTimes !== undefined && tillageTimes > 0 && (
          <FollowUpFields>
            <Controller
              control={control}
              name="tillageArea"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppChipGroup
                  label="How much of the area?"
                  options={coverageOptions}
                  value={value}
                  onChange={onChange}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />
          </FollowUpFields>
        )}
      </View>

      <Controller
        control={control}
        name="yearsUnderPractice"
        render={({ field: yearsField, fieldState: yearsFieldState }) => (
          <Controller
            control={control}
            name="monthsUnderPractice"
            render={({ field: monthsField, fieldState: monthsFieldState }) => (
              <TimeUnderPracticeField
                yearsValue={yearsField.value}
                monthsValue={monthsField.value}
                onChangeYears={yearsField.onChange}
                onChangeMonths={monthsField.onChange}
                yearsErrorMessage={yearsFieldState.error?.message}
                monthsErrorMessage={monthsFieldState.error?.message}
              />
            )}
          />
        )}
      />

      <Controller
        control={control}
        name="crop"
        render={({ field: { value, onChange }, fieldState }) => (
          <AppSelect
            label="What is growing here?"
            description="If nothing is growing now, pick the last crop you harvested."
            placeholder="Select a crop"
            options={cropOptions}
            value={value}
            onChange={onChange}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="irrigated"
        render={({ field: { value, onChange }, fieldState }) => (
          <AppChipGroup
            label="Do you water this area?"
            description="By hand, hose, canal or sprinklers. Only rain = No."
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
