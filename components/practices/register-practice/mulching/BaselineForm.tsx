import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { AppCheckbox } from "@/components/shared/AppCheckbox";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { Text } from "@/components/ui/text";
import { useState } from "react";
import {
  Control,
  Controller,
  useWatch,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";
import { View } from "react-native";
import {
  coverageOptions,
  fertilizerTypeOptions,
  tillageTimesOptions,
  tillageToolOptions,
} from "./models";
import type { RegisterPracticeInput } from "./schemas";

// Each checkbox opens a group of fields; only this form uses them.
const EVENTS = {
  tillage: "Plowed or hoed",
  fertilizer: "Chemical fertilizer",
  burning: "Burned something",
  compostOrManure: "Compost or manure",
};
type EventKey = keyof typeof EVENTS;
const EVENT_KEYS = Object.keys(EVENTS) as EventKey[];

export const BaselineForm = ({
  control,
  getValues,
  setValue,
}: {
  control: Control<RegisterPracticeInput>;
  getValues: UseFormGetValues<RegisterPracticeInput>;
  setValue: UseFormSetValue<RegisterPracticeInput>;
}) => {
  const [open, setOpen] = useState<Record<EventKey, boolean>>({
    tillage: getValues("tillage") !== undefined,
    fertilizer: getValues("fertilizer") !== undefined,
    burning: false,
    compostOrManure: false,
  });

  const toggle = (event: EventKey, isOpen: boolean) => {
    setOpen((current) => ({ ...current, [event]: isOpen }));
    // Closing a group forgets its answers, so they are not sent.
    if (!isOpen && (event === "tillage" || event === "fertilizer")) {
      setValue(event, undefined);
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

      <View className="flex-row flex-wrap gap-3">
        {EVENT_KEYS.map((event) => (
          <AppCheckbox
            key={event}
            label={EVENTS[event]}
            value={open[event]}
            onChange={(isOpen) => toggle(event, isOpen)}
          />
        ))}
      </View>

      {open.tillage && (
        <View className="gap-4 rounded-xl border border-border bg-card p-4">
          <Text bold className="uppercase text-primary">
            {EVENTS.tillage}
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

      {open.fertilizer && (
        <View className="gap-4 rounded-xl border border-border bg-card p-4">
          <Text bold className="uppercase text-primary">
            {EVENTS.fertilizer}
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
