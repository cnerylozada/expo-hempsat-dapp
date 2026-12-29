import {
  materialOptions,
  materialSourceOptions,
  materialStateOptions,
  MAX_MULCH_PHOTOS,
} from "@/components/practices/register-practice/mulching/models";
import type { CoverageLevel } from "@/server/models/practices";
import {
  AppChipGroup,
  type AppChipOption,
} from "@/components/shared/AppChipGroup";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { useCameraPhotos } from "@/components/shared/hooks";
import {
  coverageOptions,
  fromYesNo,
  toYesNo,
  yesNoOptions,
} from "@/components/shared/models";
import { PhotoListField } from "@/components/shared/PhotoListField";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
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
import type { RegisterMulchingCheckInInput } from "./schemas";

const ADDED_MULCH_FIELDS = [
  "mulchAddedAt",
  "material",
  "materialOther",
  "materialState",
  "source",
  "sourceDescription",
  "mulchAmountInKg",
] as const;

const coverageLeftOptions: AppChipOption<CoverageLevel | "none">[] = [
  ...coverageOptions,
  { value: "none", label: "None left" },
];

export type TheMulchTodayStepProps = {
  control: Control<RegisterMulchingCheckInInput>;
  getValues: UseFormGetValues<RegisterMulchingCheckInInput>;
  setValue: UseFormSetValue<RegisterMulchingCheckInInput>;
};

// Step 1, "The mulch today": how it looks now, and the mulch added since.
export const TheMulchTodayStep = ({
  control,
  getValues,
  setValue,
}: TheMulchTodayStepProps) => {
  const { errors } = useFormState({ control });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "photoList",
  });
  const addedMulch = useWatch({ control, name: "addedMulch" });
  const material = useWatch({ control, name: "material" });
  const source = useWatch({ control, name: "source" });

  useCameraPhotos({
    maxPhotos: MAX_MULCH_PHOTOS,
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
            description="The day you looked at the mulch and took the photos."
            value={value}
            onChange={onChange}
            maximumDate={new Date()}
          />
        )}
      />

      <PhotoListField
        label="Photos of the mulch"
        photoList={fields}
        maxPhotos={MAX_MULCH_PHOTOS}
        errors={errors.photoList}
        onRemovePhoto={remove}
      />

      <Controller
        control={control}
        name="mulchRemaining"
        render={({ field: { value, onChange }, fieldState }) => (
          <AppChipGroup
            label="How much of the area is still covered?"
            description="Covered = the mulch still hides the soil."
            options={coverageLeftOptions}
            value={value}
            onChange={onChange}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <View className="gap-3">
        <Controller
          control={control}
          name="addedMulch"
          render={({ field: { value, onChange }, fieldState }) => (
            <AppChipGroup
              label="Did you add more mulch?"
              description="Since your last check-in, or since you started if you had none."
              options={yesNoOptions}
              value={toYesNo(value)}
              onChange={(answer) => {
                const added = fromYesNo(answer);
                onChange(added);
                // Opening starts the date on today, closing forgets the answers,
                // so they are not sent.
                if (added) setValue("mulchAddedAt", new Date());
                else
                  ADDED_MULCH_FIELDS.forEach((key) => setValue(key, undefined));
              }}
              errorMessage={fieldState.error?.message}
            />
          )}
        />

        {addedMulch && (
          <FollowUpFields>
            <Controller
              control={control}
              name="mulchAddedAt"
              render={({ field: { value, onChange } }) => (
                <AppDateInput
                  label="When?"
                  description="If it was more than once, pick the last time."
                  value={value ?? new Date()}
                  onChange={onChange}
                  maximumDate={new Date()}
                />
              )}
            />

            <Controller
              control={control}
              name="material"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppChipGroup
                  label="What did you use as mulch?"
                  description="If you mixed several, pick the main one."
                  options={materialOptions}
                  value={value}
                  onChange={onChange}
                  errorMessage={fieldState.error?.message}
                />
              )}
            />

            {material === "other" && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="materialOther"
                  render={({
                    field: { value, onChange, onBlur },
                    fieldState,
                  }) => (
                    <AppTextInput
                      label="What was it?"
                      placeholder="e.g. Wood chips"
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
              name="materialState"
              render={({ field: { value, onChange }, fieldState }) => (
                <AppChipGroup
                  label="Fresh or dry?"
                  description="Fresh = just cut and still green. It weighs more because it holds water."
                  options={materialStateOptions}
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
                  onChange={onChange}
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
              name="mulchAmountInKg"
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
          </FollowUpFields>
        )}
      </View>
    </View>
  );
};
