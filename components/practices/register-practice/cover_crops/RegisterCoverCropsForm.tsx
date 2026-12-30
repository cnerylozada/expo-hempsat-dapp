import { useAuthedMutation } from "@/components/authedRequests";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import type { CreateCoverCropsInput } from "@/server/models/practices_type/cover_crops";
import { registerCoverCropsPracticeInArea } from "@/server/practices_type/cover_crops";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronRight } from "lucide-react-native";
import { AppButton } from "@/components/shared/AppButton";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Stepper } from "@/components/shared/Stepper";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CoverCropForm } from "./CoverCropForm";
import { BaselineForm } from "./BaselineForm";
import { CropForm } from "./CropForm";
import { ReviewStep } from "./ReviewStep";
import {
  registerCoverCropsSchema,
  type RegisterCoverCropsInput,
} from "./schemas";

const STEPS = [
  {
    label: "Your main crop",
    description:
      "This practice runs for one crop season. You'll close it at harvest.",
  },
  {
    label: "The cover crop",
    description: "What you sowed, how, and photos of it.",
  },
  {
    label: "Since your baseline",
    description: "Other work you did on this area since you registered it.",
  },
  {
    label: "Review",
    description: "Check your answers before you save.",
  },
];

const STEP_FIELDS: (keyof RegisterCoverCropsInput)[][] = [
  ["crop", "plantedAt"],
  [
    "startedAt",
    "species",
    "speciesOther",
    "sowingPattern",
    "coverage",
    "photoList",
  ],
  ["baselineEvents", "tillage", "fertilizer", "burning"],
  [],
];

export const RegisterCoverCropsForm = ({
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
    useForm<RegisterCoverCropsInput>({
      resolver: zodResolver(registerCoverCropsSchema),
      mode: "all",
      defaultValues: {
        plantedAt: null,
        startedAt: new Date(),
        species: [],
        speciesOther: "",
        photoList: [],
        baselineEvents: [],
      },
    });

  const goToStep = async (target: number) => {
    if (target < step || (await trigger(STEP_FIELDS[step]))) setStep(target);
  };

  const mutation = useAuthedMutation({
    mutationFn: (data: CreateCoverCropsInput) =>
      registerCoverCropsPracticeInArea(token, areaId, data),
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

  const onSubmit = (data: RegisterCoverCropsInput) => {
    const { baselineEvents: _baselineEvents, ...payload } = data;
    mutation.mutate(payload);
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 gap-6">
      <Stepper steps={STEPS} currentStep={step} onStepPress={goToStep} />

      <ScrollView className="flex-1" contentContainerClassName="gap-6">
        {step === 0 && <CropForm control={control} />}
        {step === 1 && (
          <CoverCropForm control={control} getValues={getValues} />
        )}
        {step === 2 && <BaselineForm control={control} setValue={setValue} />}
        {isLast && <ReviewStep values={getValues()} />}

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
