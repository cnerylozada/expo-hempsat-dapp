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
} from "@/components/shared/models";
import { useCameraPhotos } from "@/components/shared/hooks";
import { PhotoListField } from "@/components/shared/PhotoListField";
import { Text } from "@/components/ui/text";
import type { ReactNode } from "react";
import {
  Control,
  Controller,
  useWatch,
  useFieldArray,
  useFormState,
  type UseFormGetValues,
  type UseFormSetValue,
} from "react-hook-form";
import { View } from "react-native";
import { MAX_CLOUSURE_PHOTOS } from "./models";
import type { ClousureInput } from "./schemas";

export type SinceLastCheckInStepProps = {
  control: Control<ClousureInput>;
  getValues: UseFormGetValues<ClousureInput>;
  setValue: UseFormSetValue<ClousureInput>;
};

const EVENT_KEYS = Object.keys(BASELINE_EVENTS) as BaselineEvent[];

// One event's questions. Only used here.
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

// Step 2, "Since last check-in + photos": what happened, each with a "When?",
// then the photos of the area now.
export const SinceLastCheckInStep = ({
  control,
  getValues,
  setValue,
}: SinceLastCheckInStepProps) => {
  const { errors } = useFormState({ control });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "photoList",
  });
  useCameraPhotos({
    maxPhotos: MAX_CLOUSURE_PHOTOS,
    getPhotoCount: () => getValues("photoList").length,
    onAddPhotos: append,
  });
  const events = useWatch({ control, name: "events" });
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
    if (event === "none") {
      onChange(isOn ? ["none"] : []);
      setValue("tillage", undefined);
      setValue("fertilizer", undefined);
      setValue("burning", undefined);
    } else if (isOn) {
      onChange([...others, event]);
      setValue(`${event}.at`, new Date());
    } else {
      onChange(others);
      setValue(event, undefined);
    }
  };

  return (
    <View className="gap-6">
      <View className="gap-3">
        <View className="gap-1">
          <Text bold>Did any of these happen?</Text>
          <Text size="sm" className="text-muted-foreground">
            Since your last check-in, or since you started if you had none. Tap
            all that apply.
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
                onChange={onChange}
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

      <PhotoListField
        label="Photos of the area now"
        photoList={fields}
        maxPhotos={MAX_CLOUSURE_PHOTOS}
        errors={errors.photoList}
        onRemovePhoto={remove}
      />
    </View>
  );
};
