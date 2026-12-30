import { AppCheckbox } from "@/components/shared/AppCheckbox";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import { useCameraPhotos } from "@/components/shared/hooks";
import { coverageOptions } from "@/components/shared/models";
import { PhotoListField } from "@/components/shared/PhotoListField";
import { Text } from "@/components/ui/text";
import type { SowingPattern } from "@/server/models/practices_type/cover_crops";
import {
  Control,
  Controller,
  useFieldArray,
  useFormState,
  useWatch,
  type UseFormGetValues,
} from "react-hook-form";
import { View } from "react-native";
import {
  COVER_CROP_SPECIES,
  hasOtherSpecies,
  MAX_COVER_CROP_PHOTOS,
  SOWING_PATTERNS,
  SPECIES_GROUPS,
} from "./models";
import type { RegisterCoverCropsInput } from "./schemas";

export const CoverCropForm = ({
  control,
  getValues,
}: {
  control: Control<RegisterCoverCropsInput>;
  getValues: UseFormGetValues<RegisterCoverCropsInput>;
}) => {
  const { errors } = useFormState({ control });
  const plantedAt = useWatch({ control, name: "plantedAt" });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "photoList",
  });

  useCameraPhotos({
    maxPhotos: MAX_COVER_CROP_PHOTOS,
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
            label="When did you sow it?"
            description="If you sowed on several days, pick the first one."
            value={value}
            onChange={onChange}
            maximumDate={new Date()}
          />
        )}
      />

      <Controller
        control={control}
        name="species"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <View className="gap-3">
            <View className="gap-1">
              <Text bold>What did you sow?</Text>
              <Text size="sm" className="text-muted-foreground">
                Tap all that apply. Mixes are fine.
              </Text>
            </View>

            {SPECIES_GROUPS.map(({ title, speciesList }) => (
              <View key={title} className="gap-3">
                <Text size="sm" bold className="text-muted-foreground">
                  {title}
                </Text>
                <View className="flex-row flex-wrap gap-3">
                  {speciesList.map((species) => (
                    <AppCheckbox
                      key={species}
                      label={COVER_CROP_SPECIES[species]}
                      value={value.includes(species)}
                      onChange={(isOn) =>
                        onChange(
                          isOn
                            ? [...value, species]
                            : value.filter((s) => s !== species),
                        )
                      }
                    />
                  ))}
                </View>
              </View>
            ))}
            {error?.message && (
              <Text className="text-xs font-body text-destructive">
                {error.message}
              </Text>
            )}

            {hasOtherSpecies(value) && (
              <FollowUpFields>
                <Controller
                  control={control}
                  name="speciesOther"
                  render={({
                    field: { value, onChange, onBlur },
                    fieldState: { error },
                  }) => (
                    <AppTextInput
                      label="What was it?"
                      placeholder="e.g. Jack bean"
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
        name="sowingPattern"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <AppChipGroup
            label="How did you sow it?"
            description={
              plantedAt
                ? "With the main crop = growing together, like beans between maize rows."
                : "You can only pick “With the main crop” if it's already planted (step 1)."
            }
            options={(Object.keys(SOWING_PATTERNS) as SowingPattern[]).map(
              (pattern) => ({
                value: pattern,
                label: SOWING_PATTERNS[pattern],
                disabled: pattern === "with_main_crop" && !plantedAt,
              }),
            )}
            value={value}
            onChange={onChange}
            errorMessage={error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="coverage"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <AppChipGroup
            label="How much of the area did you sow?"
            options={coverageOptions}
            value={value}
            onChange={onChange}
            errorMessage={error?.message}
          />
        )}
      />

      <PhotoListField
        label="Photos of the sown area"
        photoList={fields}
        maxPhotos={MAX_COVER_CROP_PHOTOS}
        errors={errors.photoList}
        onRemovePhoto={remove}
      />
    </View>
  );
};
