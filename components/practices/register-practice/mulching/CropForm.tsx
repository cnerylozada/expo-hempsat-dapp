import { cropOptions } from "@/components/areas/register-area/models";
import { AppChipGroup } from "@/components/shared/AppChipGroup";
import { AppDateInput } from "@/components/shared/AppDateInput";
import { AppSelect } from "@/components/shared/AppSelect";
import { FollowUpFields } from "@/components/shared/FollowUpFields";
import { Text } from "@/components/ui/text";
import { Control, Controller } from "react-hook-form";
import { View } from "react-native";
import type { RegisterPracticeInput } from "./schemas";

const PLANTED_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "Not yet" },
] as const;

export const CropForm = ({
  control,
}: {
  control: Control<RegisterPracticeInput>;
}) => {
  return (
    <View className="gap-6">
      <Text className="text-muted-foreground">
        Mulching runs for one crop season. You&apos;ll close it at harvest.
      </Text>

      <Controller
        control={control}
        name="crop"
        render={({ field: { value, onChange }, fieldState: { error } }) => (
          <AppSelect
            label="What are you growing?"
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
              options={[...PLANTED_OPTIONS]}
              value={value ? "yes" : "no"}
              onChange={(answer) =>
                onChange(answer === "no" ? null : new Date())
              }
            />
            {!value && (
              <Text size="sm" className="text-muted-foreground">
                Not planted yet? You&apos;ll record the planting date in a
                check-in.
              </Text>
            )}
            {value && (
              <FollowUpFields>
                <AppDateInput
                  label="Planting date"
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
