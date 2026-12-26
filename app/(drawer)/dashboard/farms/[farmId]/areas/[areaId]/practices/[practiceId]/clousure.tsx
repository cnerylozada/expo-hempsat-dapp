import { ScreenLayout } from "@/components/ScreenLayout";
import { AppButton } from "@/components/shared/AppButton";
import { Stepper } from "@/components/shared/Stepper";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Text } from "@/components/ui/text";
import { useAuthedMutation } from "@/components/authedRequests";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { registerClousureInPractice } from "@/server/practices";
import type { CreateClousureInput } from "@/server/models/practices";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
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

const STEPS = [
  {
    label: "How it ended",
    description: "When and why it ended, and what you harvested.",
  },
  {
    label: "Since last check-in",
    description: "Other work you did since then, and your last photos.",
  },
  {
    label: "Review & sign",
    description:
      "Once finished, it can't be changed and you can't add more check-ins.",
  },
];

// What each step validates before "Next" moves on.
const STEP_FIELDS: (keyof ClousureInput)[][] = [
  ["finishedAt", "endReason", "harvested", "harvestAt", "harvestAmountInKg"],
  ["events", "tillage", "fertilizer", "photoList"],
  [],
];

// Where a farmer finishes a practice. No wallet signature yet: the design
// for "sign" is not agreed.
export default function Clousure() {
  const { farmId, areaId, practiceId } = useLocalSearchParams<{
    farmId: string;
    areaId: string;
    practiceId: string;
  }>();
  const { token } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { bottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const { control, getValues, setValue, trigger, handleSubmit } =
    useForm<ClousureInput>({
      resolver: zodResolver(clousureSchema),
      mode: "all",
      defaultValues: { finishedAt: new Date(), events: [], photoList: [] },
    });

  // Going back never validates; going forward needs the current step valid.
  const goToStep = async (target: number) => {
    if (target > step && !(await trigger(STEP_FIELDS[step]))) return;
    setStep(target);
  };

  const mutation = useAuthedMutation({
    mutationFn: (data: CreateClousureInput) =>
      registerClousureInPractice(token, areaId, practiceId, data),
    onSuccess: () => {
      // The list and every practice type's detail share this prefix.
      queryClient.invalidateQueries({
        queryKey: queryKeys.practices.byAreaId(areaId),
      });
      router.dismissTo({
        pathname: "/(drawer)/dashboard/farms/[farmId]/areas/[areaId]/(tabs)",
        params: { farmId, areaId },
      });
    },
  });

  // harvested and events only drive the form.
  const onSubmit = (data: ClousureInput) => {
    const { harvested: _harvested, events: _events, ...payload } = data;
    mutation.mutate(payload);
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

          {mutation.isError && (
            <StatusBanner
              theme="error"
              title="The practice could not be finished"
              description={mutation.error.message}
            />
          )}

          <View className="gap-3" style={{ paddingBottom: bottom }}>
            {isLast ? (
              <AppButton
                text={
                  mutation.isPending
                    ? "Finishing practice..."
                    : "Finish practice"
                }
                icon={mutation.isPending ? undefined : Check}
                disabled={mutation.isPending}
                onPress={handleSubmit(onSubmit)}
              />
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
