import {
  BASELINE_EVENTS,
  burnMaterialOptions,
  tillageTimesOptions,
  type BaselineEvent,
} from "@/components/practices/register-practice/mulching/models";
import { AppCheckbox } from "@/components/shared/AppCheckbox";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import {
  coverageOptions,
  fertilizerTypeOptions,
  toYesNo,
} from "@/components/shared/models";
import { Text } from "@/components/ui/text";
import type { ReactNode } from "react";
import {
  Control,
  Controller,
  useWatch,
  type UseFormSetValue,
} from "react-hook-form";
import { View } from "react-native";
import type { RegisterOrganicAmendmentsCheckInInput } from "./schemas";

export type SinceLastCheckInStepProps = {
  control: Control<RegisterOrganicAmendmentsCheckInInput>;
  setValue: UseFormSetValue<RegisterOrganicAmendmentsCheckInInput>;
};

const plantedOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "Not yet" },
];

const EVENT_KEYS = Object.keys(BASELINE_EVENTS) as BaselineEvent[];

const EventCard = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <FollowUpFields>
    <Text bold className="uppercase text-primary">
      {title}
    </Text>
    {children}
  </FollowUpFields>
);

export const SinceLastCheckInStep = ({
  control,
  setValue,
}: SinceLastCheckInStepProps) => {
  const events = useWatch({ control, name: "events" });
  const cropPlanted = useWatch({ control, name: "cropPlanted" });
  const fertilizerType = useWatch({ control, name: "fertilizer.type" });
  const burnMaterial = useWatch({ control, name: "burning.material" });

  // "None of these" excludes the rest. A group that opens starts on today, a
  // group that closes forgets its answers, so they are not sent.
  const toggle = (
    event: BaselineEvent,
    isOn: boolean,
    onChange: (events: BaselineEvent[]) => void,
  ) => {
    const others = events.filter((e) => e !== event && e !== "none");
    const next =
      event === "none"
        ? isOn
          ? ["none" as const]
          : []
        : isOn
          ? [...others, event]
          : others;
    onChange(next);

    if (next.includes("tillage") && !events.includes("tillage"))
      setValue("tillage.at", new Date());
    if (next.includes("fertilizer") && !events.includes("fertilizer"))
      setValue("fertilizer.at", new Date());
    if (next.includes("burning") && !events.includes("burning"))
      setValue("burning.at", new Date());

    if (!next.includes("tillage")) setValue("tillage", undefined);
    if (!next.includes("fertilizer")) setValue("fertilizer", undefined);
    if (!next.includes("burning")) setValue("burning", undefined);
  };

  return (
    <View className="gap-6">
      <View className="gap-3">
        <View className="gap-1">
          <Text bold>Did any of these happen?</Text>
          <Text size="sm" className="text-muted-foreground">
            Since your last check-in, or since you started if you had none. Tap
            all that apply. If you dug the compost or manure into the soil, tap
            &quot;Plowed or hoed&quot;.
          </Text>
        </View>

        <Controller
          control={control}
          name="events"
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
        <EventCard title={BASELINE_EVENTS.tillage}>
          <Controller
            control={control}
            name="tillage.at"
            render={({ field: { value, onChange }, fieldState }) => (
              <AppDateInput
                label="When?"
                description="If it was more than once, pick the last time."
                value={value ?? new Date()}
                onChange={onChange}
                maximumDate={new Date()}
                errorMessage={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="tillage.times"
            render={({ field: { value, onChange }, fieldState }) => (
              <AppChipGroup
                label="How many times?"
                options={tillageTimesOptions}
                value={value}
                onChange={onChange}
                errorMessage={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="tillage.area"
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
        </EventCard>
      )}

      {events.includes("fertilizer") && (
        <EventCard title={BASELINE_EVENTS.fertilizer}>
          <Controller
            control={control}
            name="fertilizer.at"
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
            name="fertilizer.type"
            render={({ field: { value, onChange }, fieldState }) => (
              <AppChipGroup
                label="Which one?"
                description="If you used more than one, pick the one you used most."
                options={fertilizerTypeOptions}
                value={value}
                onChange={(next) => {
                  onChange(next);
                  if (next !== "other") setValue("fertilizer.other", undefined);
                }}
                errorMessage={fieldState.error?.message}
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
            </FollowUpFields>
          )}
          <Controller
            control={control}
            name="fertilizer.amountInKg"
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <AppNumberInput
                label="How much, in kg?"
                placeholder="0"
                unit="kg"
                value={value}
                onChange={onChange}
                onBlur={onBlur}
                errorMessage={fieldState.error?.message}
              />
            )}
          />
        </EventCard>
      )}

      {events.includes("burning") && (
        <EventCard title={BASELINE_EVENTS.burning}>
          <Controller
            control={control}
            name="burning.at"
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
            name="burning.material"
            render={({ field: { value, onChange }, fieldState }) => (
              <AppChipGroup
                label="What did you burn?"
                options={burnMaterialOptions}
                value={value}
                onChange={onChange}
                errorMessage={fieldState.error?.message}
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
                  fieldState,
                }) => (
                  <AppTextInput
                    label="What was it?"
                    placeholder="e.g. Banana leaves"
                    value={value ?? ""}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    errorMessage={fieldState.error?.message}
                  />
                )}
              />
            </FollowUpFields>
          )}
          <Controller
            control={control}
            name="burning.area"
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
        </EventCard>
      )}

      <View className="gap-3">
        <Controller
          control={control}
          name="cropPlanted"
          render={({ field: { value, onChange }, fieldState }) => (
            <AppChipGroup
              label="Is your crop planted now?"
              description="Skip this if you already gave us the planting date."
              options={plantedOptions}
              value={toYesNo(value)}
              onChange={(answer) => {
                const planted = answer === "yes";
                onChange(planted);
                setValue("plantedAt", planted ? new Date() : undefined);
              }}
              errorMessage={fieldState.error?.message}
            />
          )}
        />

        {cropPlanted && (
          <FollowUpFields>
            <Controller
              control={control}
              name="plantedAt"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppDateInput
                  label="Planting date"
                  description="The day you planted the crop you're growing now."
                  value={value ?? new Date()}
                  onChange={onChange}
                  maximumDate={new Date()}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />
          </FollowUpFields>
        )}
      </View>
    </View>
  );
};
