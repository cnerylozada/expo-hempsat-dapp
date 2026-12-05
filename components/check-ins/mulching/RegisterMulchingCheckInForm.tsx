import { Text } from "@/components/ui/text";

export type RegisterMulchingCheckInFormProps = {
  areaId: string;
  practiceId: string;
};

// The mulching check-in: "The mulch today", "Since last check-in" and
// "Review & sign". TODO: build the steps.
export const RegisterMulchingCheckInForm = (
  _props: RegisterMulchingCheckInFormProps,
) => <Text className="text-muted-foreground">Check-in form coming soon.</Text>;
