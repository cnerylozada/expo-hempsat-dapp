import type { RegisterOrganicAmendmentsInput } from "./schemas";
import {
  coverageOptions,
  fertilizerTypeOptions,
} from "@/components/shared/models";
import { AppCheckbox } from "@/components/shared/AppCheckbox";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import { Text } from "@/components/ui/text";
import {
  Control,
  Controller,
  UseFormSetValue,
  useWatch,
} from "react-hook-form";
import { View } from "react-native";
import {
  BASELINE_EVENTS,
  type BaselineEvent,
  burnMaterialOptions,
  tillageTimesOptions,
} from "@/components/practices/register-practice/mulching/models";

const EVENT_KEYS = Object.keys(BASELINE_EVENTS) as BaselineEvent[];

export const BaselineForm = ({
  control,
  setValue,
}: {
  control: Control<RegisterOrganicAmendmentsInput>;
  setValue: UseFormSetValue<RegisterOrganicAmendmentsInput>;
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
      const closed =
        event === "none" ? ["tillage", "fertilizer", "burning"] : [event];
      if (closed.includes("tillage")) setValue("tillage", undefined);
      if (closed.includes("fertilizer")) setValue("fertilizer", undefined);
      if (closed.includes("burning")) setValue("burning", undefined);
    }
  };

  const fertilizerType = useWatch({ control, name: "fertilizer.type" });
  const burnMaterial = useWatch({ control, name: "burning.material" });

  return (
    <View className="gap-6">
      <View className="gap-3">
        <View className="gap-1">
          <Text bold>Did any of these happen?</Text>
          <Text size="sm" className="text-muted-foreground">
            Since you registered this area. Tap all that apply. If you dug the
            compost or manure into the soil, tap &quot;Plowed or hoed&quot;.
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
      </View>

      {events.includes("tillage") && (
        <FollowUpFields>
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
        </FollowUpFields>
      )}

      {events.includes("fertilizer") && (
        <FollowUpFields>
          <Text bold className="uppercase text-primary">
            {BASELINE_EVENTS.fertilizer}
          </Text>

          <Controller
            control={control}
            name="fertilizer.type"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppChipGroup
                label="Which one?"
                description="If you used more than one, pick the one you used most."
                options={fertilizerTypeOptions}
                value={value}
                onChange={onChange}
                errorMessage={error?.message}
              />
            )}
          />
          {fertilizerType === "other" && (
            <FollowUpFields>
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
            </FollowUpFields>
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
        </FollowUpFields>
      )}

      {events.includes("burning") && (
        <FollowUpFields>
          <Text bold className="uppercase text-primary">
            {BASELINE_EVENTS.burning}
          </Text>

          <Controller
            control={control}
            name="burning.material"
            render={({ field: { value, onChange }, fieldState: { error } }) => (
              <AppChipGroup
                label="What did you burn?"
                options={burnMaterialOptions}
                value={value}
                onChange={onChange}
                errorMessage={error?.message}
              />
            )}
          />
          {burnMaterial === "other" && (
            <FollowUpFields>
              <Controller
                control={control}
                name="burning.other"
                render={({
                  field: { value, onChange, onBlur },
                  fieldState: { error },
                }) => (
                  <AppTextInput
                    label="What was it?"
                    placeholder="e.g. Banana leaves"
                    value={value ?? ""}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    errorMessage={error?.message}
                  />
                )}
              />
            </FollowUpFields>
          )}
          <Controller
            control={control}
            name="burning.area"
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
        </FollowUpFields>
      )}
    </View>
  );
};
