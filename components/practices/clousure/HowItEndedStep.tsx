import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppRadioGroup } from "@/components/shared/AppRadioGroup";
import { fromYesNo, toYesNo, yesNoOptions } from "@/components/shared/models";
import { Text } from "@/components/ui/text";
import {
  Control,
  Controller,
  useWatch,
  type UseFormSetValue,
} from "react-hook-form";
import { View } from "react-native";
import { endReasonOptions } from "./models";
import type { ClousureInput } from "./schemas";

export type HowItEndedStepProps = {
  control: Control<ClousureInput>;
  setValue: UseFormSetValue<ClousureInput>;
};

// Step 1, "How it ended": when, why, and whether the crop was harvested.
export const HowItEndedStep = ({ control, setValue }: HowItEndedStepProps) => {
  const harvested = useWatch({ control, name: "harvested" });

  return (
    <View className="gap-6">
      <Controller
        control={control}
        name="finishedAt"
        render={({ field: { value, onChange }, fieldState }) => (
          <AppDateInput
            label="When did it end?"
            value={value}
            onChange={onChange}
            maximumDate={new Date()}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="endReason"
        render={({ field: { value, onChange }, fieldState }) => (
          <AppRadioGroup
            label="Why did it end?"
            options={endReasonOptions}
            value={value}
            onChange={onChange}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <View className="gap-4 rounded-xl border border-border bg-card p-4">
        <Text size="sm" bold className="uppercase text-muted-foreground">
          Harvest
        </Text>

        <Controller
          control={control}
          name="harvested"
          render={({ field: { value, onChange }, fieldState }) => (
            <AppChipGroup
              label="Did you harvest this crop?"
              options={yesNoOptions}
              value={toYesNo(value)}
              onChange={(answer) => {
                const didHarvest = fromYesNo(answer);
                onChange(didHarvest);
                // Opening starts the date on today, closing forgets the
                // answers, so they are not sent.
                if (didHarvest) setValue("harvestAt", new Date());
                else {
                  setValue("harvestAt", undefined);
                  setValue("harvestAmountInKg", undefined);
                }
              }}
              errorMessage={fieldState.error?.message}
            />
          )}
        />

        {harvested && (
          <>
            <Controller
              control={control}
              name="harvestAt"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppDateInput
                  label="When?"
                  value={value ?? new Date()}
                  onChange={onChange}
                  maximumDate={new Date()}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="harvestAmountInKg"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <AppNumberInput
                  label="How much did you harvest, in kg?"
                  placeholder="0"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />
            <Text size="sm" className="text-muted-foreground">
              From this area only. Tonnes? Enter kg: 1.85 t = 1850 kg.
            </Text>
          </>
        )}
      </View>
    </View>
  );
};
