import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronRight } from "lucide-react-native";
import { AppButton } from "@/components/shared/AppButton";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Stepper } from "@/components/shared/Stepper";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AmendmentForm } from "./AmendmentForm";
import { BaselineForm } from "./BaselineForm";
import { CropForm } from "./CropForm";
import { ReviewStep } from "./ReviewStep";
import {
  registerOrganicAmendmentsSchema,
  type RegisterOrganicAmendmentsInput,
} from "./schemas";

const STEPS = [
  "Your crop",
  "Compost or manure",
  "Since your baseline",
  "Review",
];

const STEP_FIELDS: (keyof RegisterOrganicAmendmentsInput)[][] = [
  ["crop", "plantedAt"],
  [
    "startedAt",
    "amendmentType",
    "amendmentOther",
    "manureAnimal",
    "moisture",
    "source",
    "sourceDescription",
    "amendmentAmountInKg",
    "manureAnimalOther",
    "coverage",
    "photoList",
  ],
  ["baselineEvents", "tillage", "fertilizer"],
  [],
];

export type RegisterOrganicAmendmentsFormProps = {
  onSubmit: (data: RegisterOrganicAmendmentsInput) => void;
  isSaving?: boolean;
  errorMessage?: string;
};

export const RegisterOrganicAmendmentsForm = ({
  onSubmit,
  isSaving = false,
  errorMessage,
}: RegisterOrganicAmendmentsFormProps) => {
  const { bottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const { control, getValues, setValue, trigger, handleSubmit } =
    useForm<RegisterOrganicAmendmentsInput>({
      resolver: zodResolver(registerOrganicAmendmentsSchema),
      mode: "all",
      defaultValues: {
        plantedAt: new Date(),
        startedAt: new Date(),
        amendmentOther: "",
        manureAnimalOther: "",
        sourceDescription: "",
        photoList: [],
        baselineEvents: [],
      },
    });

  const goToStep = async (target: number) => {
    if (await trigger(STEP_FIELDS[step])) setStep(target);
  };

  return (
    <KeyboardAvoidingView behavior="padding" className="flex-1 gap-6">
      <Stepper steps={STEPS} currentStep={step} onStepPress={goToStep} />

      <ScrollView className="flex-1" contentContainerClassName="gap-6">
        {step === 0 && <CropForm control={control} />}
        {step === 1 && (
          <AmendmentForm control={control} getValues={getValues} />
        )}
        {step === 2 && <BaselineForm control={control} setValue={setValue} />}
        {isLast && <ReviewStep values={getValues()} />}

        {errorMessage && (
          <StatusBanner
            theme="error"
            title="The practice could not be saved"
            description={errorMessage}
          />
        )}

        <View className="gap-3" style={{ paddingBottom: bottom }}>
          {isLast ? (
            <AppButton
              text={isSaving ? "Saving practice..." : "Save practice"}
              icon={isSaving ? undefined : Check}
              disabled={isSaving}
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
