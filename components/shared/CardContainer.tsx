import { Box } from "@/components/ui/box";
import { Pressable } from "@/components/ui/pressable";
import type { ComponentProps, ReactNode } from "react";

// The rest of the props are the ones `<Link asChild>` passes (onPress, href...).
export const CardContainer = ({
  children,
  ...props
}: Omit<ComponentProps<typeof Pressable>, "children"> & {
  children: ReactNode;
}) => (
  <Pressable
    {...props}
    className="overflow-hidden rounded-2xl border border-border bg-card active:border-primary/60 active:bg-accent"
  >
    <Box className="h-1 bg-primary/60" />
    {children}
  </Pressable>
);
