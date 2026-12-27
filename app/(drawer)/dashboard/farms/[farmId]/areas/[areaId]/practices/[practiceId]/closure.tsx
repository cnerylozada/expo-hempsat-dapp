import { ScreenLayout } from "@/components/ScreenLayout";
import { useAuthedMutation } from "@/components/authedRequests";
import { HowItEndedStep } from "@/components/practices/closure/HowItEndedStep";
import { ReviewStep } from "@/components/practices/closure/ReviewStep";
import { SinceLastCheckInStep } from "@/components/practices/closure/SinceLastCheckInStep";
import {
  closureSchema,
  type ClosureInput,
} from "@/components/practices/closure/schemas";
import { AppButton } from "@/components/shared/AppButton";
import { useSendUserOp } from "@/components/shared/hooks";
import { SaveProgressModal } from "@/components/shared/SaveProgressModal";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Stepper } from "@/components/shared/Stepper";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import {
  registerClosureInPractice,
  updateClosureSignature,
} from "@/server/practices";
import {
  getNewRowCanonicalHash,
  prepareRecordHashTx,
} from "@/server/traceability";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
    description: "Check your answers before you finish.",
  },
];

// What each step validates before "Next" moves on.
const STEP_FIELDS: (keyof ClosureInput)[][] = [
  ["finishedAt", "endReason", "harvested", "harvestAt", "harvestAmountInKg"],
  ["events", "tillage", "fertilizer", "burning", "photoList"],
  [],
];

// Where a farmer finishes a practice.
export default function Closure() {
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
    useForm<ClosureInput>({
      resolver: zodResolver(closureSchema),
      mode: "all",
      defaultValues: { finishedAt: new Date(), events: [], photoList: [] },
    });

  // Going back never validates; going forward needs the current step valid.
  const goToStep = async (target: number) => {
    if (target > step && !(await trigger(STEP_FIELDS[step]))) return;
    setStep(target);
  };

  const { sendUserOp, userOpStep, resetUserOpStep } = useSendUserOp();

  const mutation = useAuthedMutation({
    mutationFn: async (data: ClosureInput) => {
      resetUserOpStep();
      const newClosure = await registerClosureInPractice(
        token,
        areaId,
        practiceId,
        data,
      );

      const canonicalHash = await getNewRowCanonicalHash(
        "practice_closures",
        newClosure,
        data.photoList,
      );

      // Record the closure's hash on chain, keyed by its id. Without
      // sponsorship the smart account pays its own gas.
      const recordTxHash = await sendUserOp([
        prepareRecordHashTx(newClosure.id, canonicalHash),
      ]);

      await updateClosureSignature(token, areaId, practiceId, {
        signature: recordTxHash,
      });
    },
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

  return (
    <ScreenLayout>
      <KeyboardAvoidingView behavior="padding" className="flex-1 gap-6">
        <Stepper steps={STEPS} currentStep={step} onStepPress={goToStep} />

        <ScrollView className="flex-1" contentContainerClassName="gap-6">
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
                onPress={handleSubmit((data) => mutation.mutate(data))}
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

      <SaveProgressModal
        isOpen={mutation.isPending}
        currentStep={userOpStep ?? "saving"}
      />
    </ScreenLayout>
  );
}
