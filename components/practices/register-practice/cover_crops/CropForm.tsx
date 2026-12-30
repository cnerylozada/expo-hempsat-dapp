import { cropOptions } from "@/components/areas/register-area/models";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppSelect } from "@/components/shared/AppSelect";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import { Control, Controller } from "react-hook-form";
import { View } from "react-native";
import type { RegisterCoverCropsInput } from "./schemas";

const PLANTED_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "Not yet" },
] as const;

export const CropForm = ({
  control,
}: {
  control: Control<RegisterCoverCropsInput>;
}) => {
  return (
    <View className="gap-6">
      <Controller
        control={control}
        name="crop"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <AppSelect
            label="What is your main crop here?"
            description="The one you harvest or sell, not the cover crop. If it isn't planted yet, pick the crop you will plant."
            placeholder="Select a crop"
            options={cropOptions}
            value={value}
            onChange={onChange}
            errorMessage={error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="plantedAt"
        render={({ field: { value, onChange } }) => (
          <View className="gap-3">
            <AppChipGroup
              label="Is it planted yet?"
              description="If not, you'll add the planting date later, in a check-in."
              options={[...PLANTED_OPTIONS]}
              value={value ? "yes" : "no"}
              onChange={(answer) =>
                onChange(answer === "no" ? null : new Date())
              }
            />
            {value && (
              <FollowUpFields>
                <AppDateInput
                  label="Planting date"
                  description="The day you planted your main crop."
                  value={value}
                  onChange={onChange}
                  maximumDate={new Date()}
                />
              </FollowUpFields>
            )}
          </View>
        )}
      />
    </View>
  );
};
