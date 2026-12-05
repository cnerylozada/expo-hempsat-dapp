import { Box } from "@/components/ui/box";
import type { ReactNode } from "react";

export type FollowUpFieldsProps = {
  children: ReactNode;
};

// The container for the fields an answer unlocks ("Other" → "What was it?").
// The dashed tinted box says "this appeared because of what you picked".
// The dash is an inline style on purpose: Tailwind v4's `border-dashed` sets
// the --tw-border-style variable, which the inputs inside inherit, so their
// own borders turned dashed too.
export const FollowUpFields = ({ children }: FollowUpFieldsProps) => (
  <Box
    className="gap-4 rounded-xl border border-primary/40 bg-primary/5 p-4"
    style={{ borderStyle: "dashed" }}
  >
    {children}
  </Box>
);
