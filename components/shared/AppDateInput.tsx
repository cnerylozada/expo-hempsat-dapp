import { formatDate } from "@/components/shared/utils";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";

export type AppDateInputProps = {
  label: string;
  description?: string;
  value: Date;
  onChange: (value: Date) => void;
  /** Dates after this one can't be picked. */
  maximumDate?: Date;
  errorMessage?: string;
};

// A box showing the date that opens the system's own date picker, the same
// component on both platforms.
export function AppDateInput({
  label,
  description,
  value,
  onChange,
  maximumDate,
  errorMessage,
}: AppDateInputProps) {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <FormControl isInvalid={!!errorMessage}>
      <FormControlLabel className="mb-0">
        <FormControlLabelText>{label}</FormControlLabelText>
      </FormControlLabel>

      {description && (
        <Text size="sm" className="text-muted-foreground">
          {description}
        </Text>
      )}

      <Pressable
        onPress={() => setShowPicker(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${formatDate(value)}`}
        className="mt-2 h-10 justify-center rounded border border-border px-3"
      >
        <Text className="text-foreground">{formatDate(value)}</Text>
      </Pressable>

      {showPicker && (
        <DateTimePicker
          value={value}
          mode="date"
          maximumDate={maximumDate}
          onChange={(_, date) => {
            setShowPicker(false);
            if (date) onChange(date);
          }}
        />
      )}

      {errorMessage && (
        <FormControlError>
          <FormControlErrorText>{errorMessage}</FormControlErrorText>
        </FormControlError>
      )}
    </FormControl>
  );
}
