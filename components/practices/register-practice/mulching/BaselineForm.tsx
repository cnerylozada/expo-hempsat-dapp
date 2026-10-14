import { AppCheckbox } from "@/components/shared/AppCheckbox";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { Text } from "@/components/ui/text";
import type { BaselineEvent } from "@/server/models";
import { useState } from "react";
import {
  Control,
  Controller,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";
import { View } from "react-native";
import {
  BASELINE_EVENTS,
  coverageOptions,
  tillageTimesOptions,
  tillageToolOptions,
} from "./models";
import type { RegisterPracticeInput } from "./schemas";

const BASELINE_EVENT_KEYS = Object.keys(BASELINE_EVENTS) as BaselineEvent[];

// The checkboxes only open or close a group of fields; they are not data.
export const BaselineForm = ({
  control,
  getValues,
  setValue,
}: {
  control: Control<RegisterPracticeInput>;
  getValues: UseFormGetValues<RegisterPracticeInput>;
  setValue: UseFormSetValue<RegisterPracticeInput>;
}) => {
  const [open, setOpen] = useState<Record<BaselineEvent, boolean>>({
    tilled: getValues("tillageTimes") !== undefined,
    fertilizer_used: false,
    burned: false,
    compost_manure_used: false,
  });

  const toggle = (event: BaselineEvent, isOpen: boolean) => {
    setOpen((current) => ({ ...current, [event]: isOpen }));
    if (event === "tilled" && !isOpen) {
      setValue("tillageTimes", undefined);
      setValue("tillageTool", undefined);
      setValue("tillageArea", undefined);
    }
  };

  return (
    <View className="gap-4">
      <View className="gap-1">
        <Text bold>Did any of these happen?</Text>
        <Text size="sm" className="text-muted-foreground">
          Tap all that apply.
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-3">
        {BASELINE_EVENT_KEYS.map((event) => (
          <AppCheckbox
            key={event}
            label={BASELINE_EVENTS[event]}
            value={open[event]}
            onChange={(isOpen) => toggle(event, isOpen)}
          />
        ))}
      </View>

      {open.tilled && (
        <View className="gap-4 rounded-xl border border-border bg-card p-4">
          <Text bold className="uppercase text-primary">
            {BASELINE_EVENTS.tilled}
          </Text>

          <Controller
            control={control}
            name="tillageTimes"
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
            name="tillageTool"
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
            name="tillageArea"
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
    </View>
  );
};
