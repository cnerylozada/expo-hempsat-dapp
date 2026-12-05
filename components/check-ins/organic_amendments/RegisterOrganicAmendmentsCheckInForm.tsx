import { AppButton } from "@/components/shared/AppButton";
import { Stepper } from "@/components/shared/Stepper";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  registerOrganicAmendmentsCheckInSchema,
  type RegisterOrganicAmendmentsCheckInInput,
} from "./schemas";
import { ReviewStep } from "./ReviewStep";
import { SinceLastCheckInStep } from "./SinceLastCheckInStep";
import { TheAreaTodayStep } from "./TheAreaTodayStep";

export type RegisterOrganicAmendmentsCheckInFormProps = {
  areaId: string;
  practiceId: string;
};

const STEPS = ["The area today", "Since last check-in", "Review"];

// What each step validates before "Next" moves on. The last step has no fields.
const STEP_FIELDS: (keyof RegisterOrganicAmendmentsCheckInInput)[][] = [
  [
    "checkedAt",
    "photoList",
    "appliedAmendment",
    "amendmentAddedAt",
    "amendmentType",
    "amendmentOther",
    "manureAnimal",
    "manureAnimalOther",
    "moisture",
    "source",
    "sourceDescription",
    "amendmentAmountInKg",
    "coverage",
  ],
  ["events", "tillage", "fertilizer", "cropPlanted", "plantedAt"],
  [],
];

// The save comes next.
export const RegisterOrganicAmendmentsCheckInForm = (
  _props: RegisterOrganicAmendmentsCheckInFormProps,
) => {
  const { bottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const { control, getValues, setValue, trigger } =
    useForm<RegisterOrganicAmendmentsCheckInInput>({
      resolver: zodResolver(registerOrganicAmendmentsCheckInSchema),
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
          <TheAreaTodayStep
            control={control}
            getValues={getValues}
            setValue={setValue}
          />
        )}
        {step === 1 && (
          <SinceLastCheckInStep control={control} setValue={setValue} />
        )}
        {isLast && <ReviewStep values={getValues()} />}

        <View className="gap-3" style={{ paddingBottom: bottom }}>
          {isLast ? (
            <AppButton text="Save check-in" icon={Check} disabled />
          ) : (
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
