import { AreaBoundaryField } from "@/components/areas/register-area/AreaBoundaryField";
import { MAX_AREA_PHOTOS } from "@/components/areas/register-area/models";
import { AppTextInput } from "@/components/shared/AppTextInput";
import { PhotoListField } from "@/components/shared/PhotoListField";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { IAreaSummary, CreateAreaInput } from "@/server/models/areas";
import {
  Control,
  Controller,
  FieldArrayWithId,
  useFormState,
} from "react-hook-form";
import { View } from "react-native";

export type AreaDetailsStepProps = {
  control: Control<CreateAreaInput>;
  photoList: FieldArrayWithId<CreateAreaInput, "photoList">[];
  onRemovePhoto: (index: number) => void;
  farmId: string;
  existingAreaList: IAreaSummary[];
};

// Step 1, "Your land": what it is called, how it looks and where it is.
export function AreaDetailsStep({
  control,
  photoList,
  onRemovePhoto,
  farmId,
  existingAreaList,
}: AreaDetailsStepProps) {
  const { errors } = useFormState({ control, name: "photoList" });
  const photoErrors = errors.photoList;

  return (
    <View className="gap-6">
      <StatusBanner
        theme="warning"
        title="Only add cropland"
        description="Practices here work for land where crops are grown. Don't add grazing land, flooded rice paddies, or land cleared from forest or wild vegetation in recent years."
      />

      <Controller
        control={control}
        name="name"
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <AppTextInput
            label="Area name"
            placeholder="e.g. North paddock"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="description"
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <AppTextInput
            label="Description"
            placeholder="What makes this area distinct — crop, soil, irrigation zone..."
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={fieldState.error?.message}
            multiline
          />
        )}
      />

      <PhotoListField
        label="Upload photos of this area"
        photoList={photoList}
        maxPhotos={MAX_AREA_PHOTOS}
        errors={photoErrors}
        onRemovePhoto={onRemovePhoto}
      />

      <Controller
        control={control}
        name="boundaries"
        render={({ field: { value, onChange }, fieldState }) => (
          <AreaBoundaryField
            boundaries={value}
            onChange={onChange}
            errorMessage={fieldState.error?.message}
            farmId={farmId}
            existingAreaList={existingAreaList}
          />
        )}
      />
    </View>
  );
}
