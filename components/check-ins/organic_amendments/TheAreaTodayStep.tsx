import { materialSourceOptions } from "@/components/practices/register-practice/mulching/models";
import {
  amendmentTypeOptions,
  manureAnimalOptions,
  MAX_AMENDMENT_PHOTOS,
  moistureOptions,
} from "@/components/practices/register-practice/organic_amendments/models";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import { useCameraPhotos } from "@/components/shared/hooks";
import {
  coverageOptions,
  fromYesNo,
  toYesNo,
  yesNoOptions,
} from "@/components/shared/models";
import { PhotoListField } from "@/components/shared/PhotoListField";
import {
  Control,
  Controller,
  useFieldArray,
  useFormState,
  useWatch,
  type UseFormGetValues,
  type UseFormSetValue,
} from "react-hook-form";
import { View } from "react-native";
import type { RegisterOrganicAmendmentsCheckInInput } from "./schemas";

const APPLIED_FIELDS = [
  "amendmentAddedAt",
  "amendmentType",
  "amendmentOther",
  "manureAnimal",
  "manureAnimalOther",
  "moisture",
  "source",
  "sourceDescription",
  "amendmentAmountInKg",
  "coverage",
] as const;

export type TheAreaTodayStepProps = {
  control: Control<RegisterOrganicAmendmentsCheckInInput>;
  getValues: UseFormGetValues<RegisterOrganicAmendmentsCheckInInput>;
  setValue: UseFormSetValue<RegisterOrganicAmendmentsCheckInInput>;
};

export const TheAreaTodayStep = ({
  control,
  getValues,
  setValue,
}: TheAreaTodayStepProps) => {
  const { errors } = useFormState({ control });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "photoList",
  });
  const appliedAmendment = useWatch({ control, name: "appliedAmendment" });
  const amendmentType = useWatch({ control, name: "amendmentType" });
  const manureAnimal = useWatch({ control, name: "manureAnimal" });
  const source = useWatch({ control, name: "source" });

  useCameraPhotos({
    maxPhotos: MAX_AMENDMENT_PHOTOS,
    getPhotoCount: () => getValues("photoList").length,
    onAddPhotos: append,
  });

  return (
    <View className="gap-6">
      <Controller
        control={control}
        name="checkedAt"
        render={({ field: { value, onChange } }) => (
          <AppDateInput
            label="Check-in date"
            description="The day you looked at the area and took the photos."
            value={value}
            onChange={onChange}
            maximumDate={new Date()}
          />
        )}
      />

      <PhotoListField
        label="Photos of the area"
        photoList={fields}
        maxPhotos={MAX_AMENDMENT_PHOTOS}
        errors={errors.photoList}
        onRemovePhoto={remove}
      />

      <View className="gap-3">
        <Controller
          control={control}
          name="appliedAmendment"
          render={({ field: { value, onChange }, fieldState }) => (
            <AppChipGroup
              label="Did you apply more compost or manure?"
              description="Since your last check-in, or since you started if you had none."
              options={yesNoOptions}
              value={toYesNo(value)}
              onChange={(answer) => {
                const applied = fromYesNo(answer);
                onChange(applied);
                // Opening starts the date on today, closing forgets the answers,
                // so they are not sent.
                if (applied) setValue("amendmentAddedAt", new Date());
                else APPLIED_FIELDS.forEach((key) => setValue(key, undefined));
              }}
              errorMessage={fieldState.error?.message}
            />
          )}
        />

        {appliedAmendment && (
          <FollowUpFields>
            <Controller
              control={control}
              name="amendmentAddedAt"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppDateInput
                  label="When did you apply it?"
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
              name="amendmentType"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppChipGroup
                  label="What did you apply?"
                  description="Compost = plant or animal waste that has already rotted down. If you mixed several, pick the main one."
                  options={amendmentTypeOptions}
                  value={value}
                  onChange={(next) => {
                    onChange(next);
                    if (next !== "other") setValue("amendmentOther", undefined);
                    if (next !== "manure") {
                      setValue("manureAnimal", undefined);
                      setValue("manureAnimalOther", undefined);
                    }
                  }}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />

            {amendmentType === "other" && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="amendmentOther"
                  render={({
                    field: { value, onChange, onBlur },
                    fieldState,
                  }) => (
                    <AppTextInput
                      label="What was it?"
                      placeholder="e.g. Worm castings"
                      value={value ?? ""}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      errorMessage={fieldState.error?.message}
                    />
                  )}
                />
              </FollowUpFields>
            )}

            {amendmentType === "manure" && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="manureAnimal"
                  render={({ field: { value, onChange }, fieldState }) => (
                    <AppChipGroup
                      label="From which animals?"
                      description="If it came from several, pick the main one."
                      options={manureAnimalOptions}
                      value={value}
                      onChange={(next) => {
                        onChange(next);
                        if (next !== "other")
                          setValue("manureAnimalOther", undefined);
                      }}
                      errorMessage={fieldState.error?.message}
                    />
                  )}
                />
                {manureAnimal === "other" && (
                  <FollowUpFields>
                    <Controller
                      control={control}
                      name="manureAnimalOther"
                      render={({
                        field: { value, onChange, onBlur },
                        fieldState,
                      }) => (
                        <AppTextInput
                          label="Which animal?"
                          placeholder="e.g. Rabbits"
                          value={value ?? ""}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          errorMessage={fieldState.error?.message}
                        />
                      )}
                    />
                  </FollowUpFields>
                )}
              </FollowUpFields>
            )}

            <Controller
              control={control}
              name="moisture"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppChipGroup
                  label="Wet or dry?"
                  description="Wet = fresh or still moist. It weighs more because it holds water."
                  options={moistureOptions}
                  value={value}
                  onChange={onChange}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="source"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppChipGroup
                  label="Where did it come from?"
                  description="Brought in = from outside your farm, bought or given to you."
                  options={materialSourceOptions}
                  value={value}
                  onChange={(next) => {
                    onChange(next);
                    if (next !== "brought_in")
                      setValue("sourceDescription", undefined);
                  }}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />

            {source === "brought_in" && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="sourceDescription"
                  render={({
                    field: { value, onChange, onBlur },
                    fieldState,
                  }) => (
                    <AppTextInput
                      label="Where from?"
                      placeholder="e.g. Neighbor's farm, 2 km away"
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
              name="amendmentAmountInKg"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <AppNumberInput
                  label="How much, in kg?"
                  placeholder="0"
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="coverage"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppChipGroup
                  label="How much of the area did it cover?"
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
    </View>
  );
};
