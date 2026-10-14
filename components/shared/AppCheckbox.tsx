import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import Ionicons from "@expo/vector-icons/Ionicons";
import { cssInterop } from "nativewind";

cssInterop(Ionicons, {
  className: { target: "style", nativeStyleToProp: { color: true } },
});

export type AppCheckboxProps = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

// Meant for a flex-row flex-wrap parent: two per row, one if the label is long.
// Same look as an AppRadioGroup option. Built from a Pressable because the
// vendored gluestack checkbox needs lucide, which this project doesn't install.
export function AppCheckbox({ label, value, onChange }: AppCheckboxProps) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      className={`min-w-[45%] flex-1 flex-row items-center gap-3 rounded-xl border p-4 active:opacity-70 ${
        value ? "border-primary bg-primary/10" : "border-border bg-card"
      }`}
    >
      <Box
        className={`h-5 w-5 items-center justify-center rounded border ${
          value ? "border-primary bg-primary" : "border-border"
        }`}
      >
        {value && (
          <Ionicons
            name="checkmark"
            size={14}
            className="text-primary-foreground"
          />
        )}
      </Box>
      <Text className={`flex-1 ${value ? "text-primary" : "text-foreground"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
