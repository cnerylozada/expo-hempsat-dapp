import { ScreenLayout } from "@/components/ScreenLayout";
import { AppButton } from "@/components/shared/AppButton";
import { Stepper } from "@/components/shared/Stepper";
import { Text } from "@/components/ui/text";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HowItEndedStep } from "@/components/practices/clousure/HowItEndedStep";
import { ReviewStep } from "@/components/practices/clousure/ReviewStep";
import { SinceLastCheckInStep } from "@/components/practices/clousure/SinceLastCheckInStep";
import {
  clousureSchema,
  type ClousureInput,
} from "@/components/practices/clousure/schemas";

const STEPS = ["How it ended", "Since last check-in + photos", "Review & sign"];

// What each step validates before "Next" moves on.
const STEP_FIELDS: (keyof ClousureInput)[][] = [
  ["finishedAt", "endReason", "harvested", "harvestAt", "harvestAmountInKg"],
  ["events", "tillage", "fertilizer", "photoList"],
  [],
];

// Where a farmer finishes a practice. The three steps are built; the save
// is not.
export default function Clousure() {
  // areaId and practiceId will go to the save request.
  useLocalSearchParams<{
    farmId: string;
    areaId: string;
    practiceId: string;
  }>();
  const { bottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const { control, getValues, setValue, trigger } = useForm<ClousureInput>({
    resolver: zodResolver(clousureSchema),
    mode: "all",
    defaultValues: { finishedAt: new Date(), events: [], photoList: [] },
  });

  // Going back never validates; going forward needs the current step valid.
  const goToStep = async (target: number) => {
    if (target > step && !(await trigger(STEP_FIELDS[step]))) return;
    setStep(target);
  };

  return (
    <ScreenLayout>
      <KeyboardAvoidingView behavior="padding" className="flex-1 gap-6">
        <Stepper steps={STEPS} currentStep={step} onStepPress={goToStep} />

        <ScrollView className="flex-1" contentContainerClassName="gap-6">
          <Text size="lg" bold className="text-foreground">
            {step === 0 && "How did it end?"}
            {step === 1 && "Since your last check-in"}
            {isLast && "Review & sign"}
          </Text>

          {step === 0 && (
            <HowItEndedStep control={control} setValue={setValue} />
          )}
          {step === 1 && (
            <SinceLastCheckInStep
              control={control}
              getValues={getValues}
              setValue={setValue}
            />
          )}
          {isLast && <ReviewStep values={getValues()} />}

          <View className="gap-3" style={{ paddingBottom: bottom }}>
            {isLast ? (
              <AppButton text="Finish practice" icon={Check} disabled />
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
    </ScreenLayout>
  );
}
