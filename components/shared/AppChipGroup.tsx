import { Box } from "@/components/ui/box";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

export type AppChipOption<T extends string | number> = {
  value: T;
  label: string;
  disabled?: boolean;
};

export type AppChipGroupProps<T extends string | number> = {
  label: string;
  description?: string;
  options: AppChipOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  errorMessage?: string;
};

// A lighter AppRadioGroup: one choice, shown as pills that wrap like inline
// text, so short options need no column setting. Use AppRadioGroup when an
// option needs a hint.
export function AppChipGroup<T extends string | number>({
  label,
  description,
  options,
  value,
  onChange,
  errorMessage,
}: AppChipGroupProps<T>) {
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

      <Box
        accessibilityRole="radiogroup"
        className="mt-2 flex-row flex-wrap gap-2"
      >
        {options.map((option) => {
          const isSelected = value === option.value;

          return (
            <Pressable
              key={String(option.value)}
              onPress={() => onChange(option.value)}
              disabled={option.disabled}
              hitSlop={4} // half the gap: easy to tap without overlapping
              accessibilityRole="radio"
              accessibilityState={{
                checked: isSelected,
                disabled: option.disabled,
              }}
              className={`rounded-full border px-3 py-2 active:opacity-70 ${
                isSelected
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card"
              } ${option.disabled ? "opacity-50" : ""}`}
            >
              <Text
                bold={isSelected}
                className={isSelected ? "text-primary" : "text-foreground"}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </Box>

      {errorMessage && (
        <FormControlError>
          <FormControlErrorText>{errorMessage}</FormControlErrorText>
        </FormControlError>
      )}
    </FormControl>
  );
}
