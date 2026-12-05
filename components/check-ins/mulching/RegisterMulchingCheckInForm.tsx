import { AppButton } from "@/components/shared/AppButton";
import { Stepper } from "@/components/shared/Stepper";
import { Text } from "@/components/ui/text";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  registerMulchingCheckInSchema,
  type RegisterMulchingCheckInInput,
} from "./schemas";
import { SinceLastCheckInStep } from "./SinceLastCheckInStep";
import { TheMulchTodayStep } from "./TheMulchTodayStep";

export type RegisterMulchingCheckInFormProps = {
  areaId: string;
  practiceId: string;
};

const STEPS = ["The mulch today", "Since last check-in", "Review"];

// What each step validates before "Next" moves on. The last step has no fields.
const STEP_FIELDS: (keyof RegisterMulchingCheckInInput)[][] = [
  [
    "checkedAt",
    "mulchRemaining",
    "photoList",
    "addedMulch",
    "mulchAddedAt",
    "material",
    "materialOther",
    "materialState",
    "source",
    "sourceDescription",
    "mulchAmountInKg",
  ],
  ["events", "tillage", "fertilizer"],
  [],
];

// TODO: the review and the save.
export const RegisterMulchingCheckInForm = (
  // The route ids are for the save, once it exists.
  _props: RegisterMulchingCheckInFormProps,
) => {
  const { bottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const { control, getValues, setValue, trigger } =
    useForm<RegisterMulchingCheckInInput>({
      resolver: zodResolver(registerMulchingCheckInSchema),
      mode: "all",
      defaultValues: { checkedAt: new Date(), photoList: [], events: [] },
    });

  // Going back never validates; going forward needs the current step valid.
  const goToStep = async (target: number) => {
    if (target > step && !(await trigger(STEP_FIELDS[step]))) return;
    setStep(target);
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 gap-6">
      <Stepper steps={STEPS} currentStep={step} onStepPress={goToStep} />

      <ScrollView className="flex-1" contentContainerClassName="gap-6">
        {step === 0 && (
          <TheMulchTodayStep
            control={control}
            getValues={getValues}
            setValue={setValue}
          />
        )}

        {step === 1 && (
          <SinceLastCheckInStep control={control} setValue={setValue} />
        )}

        {isLast && (
          <Text className="text-muted-foreground">
            Once saved, this check-in can&apos;t be changed.
          </Text>
        )}

        <View className="gap-3" style={{ paddingBottom: bottom }}>
          {!isLast && (
            <AppButton
              text="Next"
              icon={ChevronRight}
              onPress={() => goToStep(step + 1)}
            />
          )}
          {step > 0 && (
            <AppButton
              text="Back"
              theme="secondary"
              outline
              onPress={() => goToStep(step - 1)}
            />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};
