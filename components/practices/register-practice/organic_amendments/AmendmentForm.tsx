import type { RegisterOrganicAmendmentsInput } from "./schemas";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppNumberInput } from "@/components/shared/AppNumberInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { useCameraPhotos } from "@/components/shared/hooks";
import { coverageOptions } from "@/components/shared/models";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import { PhotoListField } from "@/components/shared/PhotoListField";
import { materialSourceOptions } from "@/components/practices/register-practice/mulching/models";
import {
  Control,
  Controller,
  useFieldArray,
  useFormState,
  useWatch,
  type UseFormGetValues,
} from "react-hook-form";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { Info } from "lucide-react-native";
import { View } from "react-native";
import {
  amendmentTypeOptions,
  manureAnimalOptions,
  MAX_AMENDMENT_PHOTOS,
  moistureOptions,
} from "./models";

export const AmendmentForm = ({
  control,
  getValues,
}: {
  control: Control<RegisterOrganicAmendmentsInput>;
  getValues: UseFormGetValues<RegisterOrganicAmendmentsInput>;
}) => {
  const { errors } = useFormState({ control });
  const manureAnimal = useWatch({ control, name: "manureAnimal" });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "photoList",
  });

  useCameraPhotos({
    maxPhotos: MAX_AMENDMENT_PHOTOS,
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
            label="Date applied"
            value={value}
            onChange={onChange}
            maximumDate={new Date()}
          />
        )}
      />

      <Controller
        control={control}
        name="amendmentType"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <View className="gap-3">
            <AppChipGroup
              label="What did you apply?"
              description={"Picking \u201cOther\u201d asks you what it was."}
              options={amendmentTypeOptions}
              value={value}
              onChange={onChange}
              errorMessage={error?.message}
            />
            {value === "manure" && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="manureAnimal"
                  render={({
                    field: { value, onChange },
                    fieldState: { error },
                  }) => (
                    <AppChipGroup
                      label="From which animals?"
                      description="Only asked for manure. Each one feeds the soil differently."
                      options={manureAnimalOptions}
                      value={value}
                      onChange={onChange}
                      errorMessage={error?.message}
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
                        fieldState: { error },
                      }) => (
                        <AppTextInput
                          label="Which animal?"
                          placeholder="e.g. Rabbits"
                          value={value ?? ""}
                          onChangeText={onChange}
                          onBlur={onBlur}
                          errorMessage={error?.message}
                        />
                      )}
                    />
                  </FollowUpFields>
                )}
              </FollowUpFields>
            )}
            {value === "other" && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="amendmentOther"
                  render={({
                    field: { value, onChange, onBlur },
                    fieldState: { error },
                  }) => (
                    <AppTextInput
                      label="What was it?"
                      placeholder="e.g. Worm castings"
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
        name="moisture"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <AppChipGroup
            label="Wet or dry?"
            description="Fresh manure is mostly water."
            options={moistureOptions}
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
        name="amendmentAmountInKg"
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
            label="How much of the area did it cover?"
            options={coverageOptions}
            value={value}
            onChange={onChange}
            errorMessage={error?.message}
          />
        )}
      />

      <Box className="flex-row items-start gap-3 rounded-xl border border-border bg-card p-3">
        <Icon as={Info} size="md" className="text-muted-foreground" />
        <Text size="sm" className="flex-1 text-muted-foreground">
          Dug it into the soil? Report it as plowing or hoeing in the next step.
        </Text>
      </Box>

      <PhotoListField
        label="Photos of what you applied"
        photoList={fields}
        maxPhotos={MAX_AMENDMENT_PHOTOS}
        errors={errors.photoList}
        onRemovePhoto={remove}
      />
    </View>
  );
};
