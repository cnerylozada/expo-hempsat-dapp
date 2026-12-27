import { coverageOptions } from "@/components/shared/models";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { useCameraPhotos } from "@/components/shared/hooks";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import { PhotoListField } from "@/components/shared/PhotoListField";
import {
  Control,
  Controller,
  useFieldArray,
  useFormState,
  type UseFormGetValues,
} from "react-hook-form";
import { View } from "react-native";
import {
  materialOptions,
  materialSourceOptions,
  materialStateOptions,
  MAX_MULCH_PHOTOS,
} from "./models";
import type { RegisterPracticeInput } from "./schemas";

export const MaterialForm = ({
  control,
  getValues,
}: {
  control: Control<RegisterPracticeInput>;
  getValues: UseFormGetValues<RegisterPracticeInput>;
}) => {
  const { errors } = useFormState({ control });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "photoList",
  });

  useCameraPhotos({
    maxPhotos: MAX_MULCH_PHOTOS,
    getPhotoCount: () => getValues("photoList").length,
    onAddPhotos: append,
  });

  return (
    <View className="gap-6">
      <Controller
        control={control}
        name="startedAt"
        render={({ field: { value, onChange } }) => (
          <AppDateInput
            label="When did you spread the mulch?"
            description="This season. It can be before or after planting."
            value={value}
            onChange={onChange}
            maximumDate={new Date()}
          />
        )}
      />

      <Controller
        control={control}
        name="material"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <View className="gap-3">
            <AppChipGroup
              label="What did you use as mulch?"
              description="The plant material you spread to cover the soil. If you mixed several, pick the main one."
              options={materialOptions}
              value={value}
              onChange={onChange}
              errorMessage={error?.message}
            />
            {value === "other" && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="materialOther"
                  render={({
                    field: { value, onChange, onBlur },
                    fieldState: { error },
                  }) => (
                    <AppTextInput
                      label="What was it?"
                      placeholder="e.g. Wood chips"
                      value={value ?? ""}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      errorMessage={error?.message}
                    />
                  )}
                />
              </FollowUpFields>
            )}
          </View>
        )}
      />

      <Controller
        control={control}
        name="materialState"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <AppChipGroup
            label="Fresh or dry?"
            description="Fresh = just cut and still green. It weighs more because it holds water."
            options={materialStateOptions}
            value={value}
            onChange={onChange}
            errorMessage={error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="source"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <View className="gap-3">
            <AppChipGroup
              label="Where did it come from?"
              description="Brought in = from outside your farm, bought or given to you."
              options={materialSourceOptions}
              value={value}
              onChange={onChange}
              errorMessage={error?.message}
            />
            {value === "brought_in" && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="sourceDescription"
                  render={({
                    field: { value, onChange, onBlur },
                    fieldState: { error },
                  }) => (
                    <AppTextInput
                      label="Where from?"
                      placeholder="e.g. Neighbor's farm, 2 km away"
                      value={value ?? ""}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      errorMessage={error?.message}
                    />
                  )}
                />
              </FollowUpFields>
            )}
          </View>
        )}
      />

      <Controller
        control={control}
        name="mulchAmountInKg"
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

      <Controller
        control={control}
        name="coverage"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <AppChipGroup
            label="How much of the area is covered?"
            options={coverageOptions}
            value={value}
            onChange={onChange}
            errorMessage={error?.message}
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
    </View>
  );
};
