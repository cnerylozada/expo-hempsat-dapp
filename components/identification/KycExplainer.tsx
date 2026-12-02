import { Icon } from "@/components/ui/icon";
import {
  Fingerprint,
  Info,
  Key,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react-native";
import { ReasonRow } from "@/components/shared/ReasonRow";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

type Reason = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const REASONS: Reason[] = [
  {
    icon: ShieldCheck,
    title: "Compliance",
    description:
      "Hemp farming is regulated — verifying who's behind each farm keeps the whole network compliant.",
  },
  {
    icon: Fingerprint,
    title: "Trust",
    description:
      "Buyers and partners can trust that every registered farm is tied to a real, verified person.",
  },
  {
    icon: Key,
    title: "Access",
    description:
      "Verification unlocks farm registration and the blockchain certificates tied to your wallet.",
  },
];

/**
 * Explains why identity verification matters, shown above the "Please
 * identify yourself" prompt on the dashboard. Content is fixed rather than
 * prop-driven — this has a single call site today, so it isn't generalized
 * into an `InstructionsCard`-style reusable component yet. The rows
 * themselves are the shared `ReasonRow`.
 */
export function KycExplainer() {
  return (
    <Box className="gap-3 rounded-xl border border-border bg-card p-4">
      <Box className="flex-row items-center gap-2">
        <Icon as={Info} size="md" className="text-primary" />
        <Text bold className="text-foreground">
          Why we ask for identity verification
        </Text>
      </Box>

      <Box className="gap-3">
        {REASONS.map((reason) => (
          <ReasonRow key={reason.title} {...reason} />
        ))}
      </Box>
    </Box>
  );
}
