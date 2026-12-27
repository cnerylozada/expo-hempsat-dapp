import { StatusBanner } from "@/components/shared/StatusBanner";
import { Box } from "@/components/ui/box";
import { Icon } from "@/components/ui/icon";
import {
  Popover,
  PopoverBackdrop,
  PopoverContent,
} from "@/components/ui/popover";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { ShieldCheck } from "lucide-react-native";

const TITLE = "Verified on the blockchain";

export type VerifiedOnChainProps = {
  /** screen: full banner. card: a tab for the top right corner of a card. icon: only the shield, touch it to read what it means. */
  variant?: "screen" | "card" | "icon";
};

// Shown on a record whose data matches the hash recorded on chain.
export function VerifiedOnChain({ variant = "screen" }: VerifiedOnChainProps) {
  if (variant === "card")
    return (
      <Box className="flex-row items-center gap-2 self-end rounded-bl-xl bg-green-600/10 px-3 py-1">
        <Icon as={ShieldCheck} size="sm" className="text-green-600" />
        <Text size="sm" bold className="text-green-600">
          {TITLE}
        </Text>
      </Box>
    );

  if (variant === "icon")
    return (
      <Popover
        placement="top"
        trigger={(triggerProps) => (
          <Pressable
            {...triggerProps}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={TITLE}
          >
            <Icon as={ShieldCheck} size="md" className="text-green-600" />
          </Pressable>
        )}
      >
        <PopoverBackdrop />
        <PopoverContent className="w-auto p-3">
          <Text size="sm">{TITLE}</Text>
        </PopoverContent>
      </Popover>
    );

  return (
    <StatusBanner
      theme="success"
      title={TITLE}
      description="Details and photos match the blockchain record. Anyone can trust them."
    />
  );
}
