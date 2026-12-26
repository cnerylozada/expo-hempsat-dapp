import { Check, ChevronRight } from "lucide-react-native";
import { useAuthedMutation } from "@/components/authedRequests";
import { AppButton } from "@/components/shared/AppButton";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Stepper } from "@/components/shared/Stepper";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import type { CreateMulchingInput } from "@/server/models/practices_type/mulching";
import { registerMulchingPracticeInArea } from "@/server/practices_type/mulching";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BaselineForm } from "./BaselineForm";
import { CropForm } from "./CropForm";
import { MaterialForm } from "./MaterialForm";
import { ReviewAndSignStep } from "./ReviewAndSignStep";
import { registerPracticeSchema, type RegisterPracticeInput } from "./schemas";

const STEPS = [
  {
    label: "Your crop",
    description:
      "Mulching runs for one crop season. You'll close it at harvest.",
  },
  {
    label: "The mulch",
    description: "What you spread, how much, and photos of it.",
  },
  {
    label: "Since your baseline",
    description: "Other work you did on this area since you registered it.",
  },
  {
    label: "Review & sign",
    description: "Check your answers. Once saved, they can't be changed.",
  },
];

const STEP_FIELDS: (keyof RegisterPracticeInput)[][] = [
  ["crop", "plantedAt"],
  [
    "startedAt",
    "material",
    "materialOther",
    "materialState",
    "source",
    "sourceDescription",
    "mulchAmountInKg",
    "coverage",
    "photoList",
  ],
  ["baselineEvents", "tillage", "fertilizer", "burning"],
  [],
];

export const RegisterMulchingForm = ({
  farmId,
  areaId,
}: {
  farmId: string;
  areaId: string;
}) => {
  const { token } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { bottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const { control, getValues, setValue, trigger, handleSubmit } =
    useForm<RegisterPracticeInput>({
      resolver: zodResolver(registerPracticeSchema),
      mode: "all",
      defaultValues: {
        plantedAt: new Date(),
        startedAt: new Date(),
        materialOther: "",
        sourceDescription: "",
        photoList: [],
        baselineEvents: [],
      },
    });

  const goToStep = async (target: number) => {
    if (await trigger(STEP_FIELDS[step])) setStep(target);
  };

  const mutation = useAuthedMutation({
    mutationFn: (data: CreateMulchingInput) =>
      registerMulchingPracticeInArea(token, areaId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.practices.byAreaId(areaId),
      });
      router.dismissTo({
        pathname: "/(drawer)/dashboard/farms/[farmId]/areas/[areaId]/(tabs)",
        params: { farmId, areaId },
      });
    },
  });

  const onSubmit = (data: RegisterPracticeInput) => {
    const { baselineEvents: _baselineEvents, ...payload } = data;
    mutation.mutate(payload);
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 gap-6">
      <Stepper steps={STEPS} currentStep={step} onStepPress={goToStep} />

      <ScrollView className="flex-1" contentContainerClassName="gap-6">
        {step === 0 && <CropForm control={control} />}
        {step === 1 && <MaterialForm control={control} getValues={getValues} />}
        {step === 2 && <BaselineForm control={control} setValue={setValue} />}
        {isLast && <ReviewAndSignStep values={getValues()} />}

        {mutation.isError && (
          <StatusBanner
            theme="error"
            title="The practice could not be saved"
            description={mutation.error.message}
          />
        )}

        <View className="gap-3" style={{ paddingBottom: bottom }}>
          {isLast ? (
            <AppButton
              text={mutation.isPending ? "Saving practice..." : "Save practice"}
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
