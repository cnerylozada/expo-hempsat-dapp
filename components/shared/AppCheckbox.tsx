import { Icon } from "@/components/ui/icon";
import { Check } from "lucide-react-native";
import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";

export type AppCheckboxProps = {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

// Meant for a flex-row flex-wrap parent: two per row, one if the label is long.
// Same look as an AppRadioGroup option, with chip padding. Built from a Pressable because the
// vendored gluestack checkbox needs lucide, which this project doesn't install.
export function AppCheckbox({ label, value, onChange }: AppCheckboxProps) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      hitSlop={4}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      className={`min-w-[45%] flex-1 flex-row items-center gap-2 rounded-xl border px-3 py-2 active:opacity-70 ${
        value ? "border-primary bg-primary/10" : "border-border bg-card"
      }`}
    >
      <Box
        className={`h-5 w-5 items-center justify-center rounded border ${
          value ? "border-primary bg-primary" : "border-border"
        }`}
      >
        {value && (
          <Icon as={Check} size="sm" className="text-primary-foreground" />
        )}
      </Box>
      <Text className={`flex-1 ${value ? "text-primary" : "text-foreground"}`}>
        {label}
      </Text>
    </Pressable>
  );
}
