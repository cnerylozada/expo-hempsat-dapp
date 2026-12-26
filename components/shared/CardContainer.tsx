import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import type { ReactNode } from "react";

// lg: a card with a lot of content, bar on top. sm: a short item, like a row
// in a list, bar on the left.
const SIZES = {
  lg: { card: "rounded-2xl", bar: "h-1" },
  sm: { card: "rounded-xl", bar: "absolute inset-y-0 left-0 w-1" },
};

type CardContainerProps = {
  children: ReactNode;
  size?: keyof typeof SIZES;
  onPress?: () => void; // passed by `<Link asChild>`
};

export const CardContainer = ({
  children,
  size = "lg",
  onPress,
}: CardContainerProps) => (
  <Pressable
    onPress={onPress}
    className={`overflow-hidden border border-border bg-card active:border-primary/60 active:bg-accent ${SIZES[size].card}`}
  >
    <Box className={`bg-primary/60 ${SIZES[size].bar}`} />
    {children}
  </Pressable>
);
