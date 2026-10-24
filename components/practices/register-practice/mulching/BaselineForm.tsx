import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { AppCheckbox } from "@/components/shared/AppCheckbox";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { Text } from "@/components/ui/text";
import {
  Control,
  Controller,
  useWatch,
  UseFormSetValue,
} from "react-hook-form";
import { View } from "react-native";
import {
  BASELINE_EVENTS,
  type BaselineEvent,
  coverageOptions,
  fertilizerTypeOptions,
  tillageTimesOptions,
  tillageToolOptions,
} from "./models";
import type { RegisterPracticeInput } from "./schemas";

const EVENT_KEYS = Object.keys(BASELINE_EVENTS) as BaselineEvent[];

export const BaselineForm = ({
  control,
  setValue,
}: {
  control: Control<RegisterPracticeInput>;
  setValue: UseFormSetValue<RegisterPracticeInput>;
}) => {
  const events = useWatch({ control, name: "baselineEvents" });

  // "None of these" excludes the rest. Closing a group forgets its answers,
  // so they are not sent.
  const toggle = (
    event: BaselineEvent,
    isOn: boolean,
    onChange: (events: BaselineEvent[]) => void,
  ) => {
    const others = events.filter((e) => e !== event && e !== "none");
    if (event === "none") onChange(isOn ? ["none"] : []);
    else onChange(isOn ? [...others, event] : others);

    if (event === "none" ? isOn : !isOn) {
      const closed = event === "none" ? ["tillage", "fertilizer"] : [event];
      if (closed.includes("tillage")) setValue("tillage", undefined);
      if (closed.includes("fertilizer")) setValue("fertilizer", undefined);
    }
  };

  const fertilizerType = useWatch({ control, name: "fertilizer.type" });

  return (
    <View className="gap-4">
      <View className="gap-1">
        <Text bold>Did any of these happen?</Text>
        <Text size="sm" className="text-muted-foreground">
          Tap all that apply.
        </Text>
      </View>

      <Controller
        control={control}
        name="baselineEvents"
        render={({ field: { onChange }, fieldState: { error } }) => (
          <View className="gap-1">
            <View className="flex-row flex-wrap gap-3">
              {EVENT_KEYS.map((event) => (
                <AppCheckbox
                  key={event}
                  label={BASELINE_EVENTS[event]}
                  value={events.includes(event)}
                  onChange={(isOn) => toggle(event, isOn, onChange)}
                />
              ))}
            </View>
            {error?.message && (
              <Text className="text-xs font-body text-destructive">
                {error.message}
              </Text>
            )}
          </View>
        )}
      />

      {events.includes("tillage") && (
        <View className="gap-4 rounded-xl border border-border bg-card p-4">
          <Text bold className="uppercase text-primary">
            {BASELINE_EVENTS.tillage}
          </Text>

          <Controller
            control={control}
            name="tillage.times"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppChipGroup
                label="How many times?"
                options={tillageTimesOptions}
                value={value}
                onChange={onChange}
                errorMessage={error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="tillage.tool"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppChipGroup
                label="What did you use?"
                options={tillageToolOptions}
                value={value}
                onChange={onChange}
                errorMessage={error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="tillage.area"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppChipGroup
                label="How much of the area?"
                options={coverageOptions}
                value={value}
                onChange={onChange}
                errorMessage={error?.message}
              />
            )}
          />
        </View>
      )}

      {events.includes("fertilizer") && (
        <View className="gap-4 rounded-xl border border-border bg-card p-4">
          <Text bold className="uppercase text-primary">
            {BASELINE_EVENTS.fertilizer}
          </Text>

          <Controller
            control={control}
            name="fertilizer.type"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppChipGroup
                label="Which one?"
                options={fertilizerTypeOptions}
                value={value}
                onChange={onChange}
                errorMessage={error?.message}
              />
            )}
          />
          {fertilizerType === "other" && (
            <Controller
              control={control}
              name="fertilizer.other"
              render={({
                field: { value, onChange, onBlur },
                fieldState: { error },
              }) => (
                <AppTextInput
                  label="Product name"
                  placeholder="e.g. Ammonium sulfate"
                  value={value ?? ""}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  errorMessage={error?.message}
                />
              )}
            />
          )}
          <Controller
            control={control}
            name="fertilizer.amountInKg"
            render={({
              field: { value, onChange, onBlur },
              fieldState: { error },
            }) => (
              <AppNumberInput
                label="How much, in kg?"
                placeholder="0"
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                errorMessage={error?.message}
              />
            )}
          />
        </View>
      )}
    </View>
  );
};
