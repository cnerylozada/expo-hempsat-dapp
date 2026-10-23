import { AppCheckbox } from "@/components/shared/AppCheckbox";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { Text } from "@/components/ui/text";
import { useState } from "react";
import {
  Control,
  Controller,
  UseFormGetValues,
  UseFormSetValue,
} from "react-hook-form";
import { View } from "react-native";
import {
  coverageOptions,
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
    fertilizer: false,
    burning: false,
    compostOrManure: false,
  });

  const toggle = (event: EventKey, isOpen: boolean) => {
    setOpen((current) => ({ ...current, [event]: isOpen }));
    if (event === "tillage" && !isOpen) {
      setValue("tillage", undefined);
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
    </View>
  );
};
