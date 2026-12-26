import { useAuthedMutation } from "@/components/authedRequests";
import { AppButton } from "@/components/shared/AppButton";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Stepper } from "@/components/shared/Stepper";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { registerOrganicAmendmentsCheckInInPractice } from "@/server/check_ins/organic_amendments";
import type { CreateOrganicAmendmentsCheckInInput } from "@/server/models/check_ins/organic_amendments";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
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
  farmId: string;
  areaId: string;
  practiceId: string;
};

const STEPS = [
  {
    label: "The area today",
    description:
      "Show how the area looks now. Take the photos from the same spots as last time.",
  },
  {
    label: "Since last check-in",
    description: "Other work you did on this area since then.",
  },
  {
    label: "Review",
    description: "Check your answers. Once saved, they can't be changed.",
  },
];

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

export const RegisterOrganicAmendmentsCheckInForm = ({
  farmId,
  areaId,
  practiceId,
}: RegisterOrganicAmendmentsCheckInFormProps) => {
  const { token } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { bottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const { control, getValues, setValue, trigger, handleSubmit } =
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

  const mutation = useAuthedMutation({
    mutationFn: (data: CreateOrganicAmendmentsCheckInInput) =>
      registerOrganicAmendmentsCheckInInPractice(
        token,
        areaId,
        practiceId,
        data,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.practices.byAreaId(areaId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.practices.organicAmendmentsById(areaId, practiceId),
      });
      router.dismissTo({
        pathname: "/(drawer)/dashboard/farms/[farmId]/areas/[areaId]/(tabs)",
        params: { farmId, areaId },
      });
    },
  });

  // appliedAmendment, events and cropPlanted only drive the form.
  const onSubmit = (data: RegisterOrganicAmendmentsCheckInInput) => {
    const {
      appliedAmendment: _appliedAmendment,
      events: _events,
      cropPlanted: _cropPlanted,
      ...payload
    } = data;
    mutation.mutate(payload);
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

        {mutation.isError && (
          <StatusBanner
            theme="error"
            title="The check-in could not be saved"
            description={mutation.error.message}
          />
        )}

        <View className="gap-3" style={{ paddingBottom: bottom }}>
          {isLast ? (
            <AppButton
              text={mutation.isPending ? "Saving check-in..." : "Save check-in"}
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
  );
};
