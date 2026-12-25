import { AreaDetailsStep } from "@/components/areas/register-area/AreaDetailsStep";
import { AreaHistoryStep } from "@/components/areas/register-area/AreaHistoryStep";
import { AreaTodayStep } from "@/components/areas/register-area/AreaTodayStep";
import { MAX_AREA_PHOTOS } from "@/components/areas/register-area/models";
import { ReviewStep } from "@/components/areas/register-area/ReviewStep";
import { registerAreaSchema } from "@/components/areas/register-area/schemas";
import { useAuthedMutation, useAuthedQuery } from "@/components/authedRequests";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ScreenLayout } from "@/components/ScreenLayout";
import { AppButton } from "@/components/shared/AppButton";
import {
  useCameraPhotos,
  useSendUserOp,
  UserOpStep,
} from "@/components/shared/hooks";
import { SaveProgressModal } from "@/components/shared/SaveProgressModal";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Stepper } from "@/components/shared/Stepper";
import { farmRecordsContract } from "@/libs/contracts";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import {
  getAreaListByFarmId,
  registerAreaInFarm,
  updateAreaSignature,
} from "@/server/areas";
import { CreateAreaInput } from "@/server/models/areas";
import { getCanonicalHash, uuidToRecordId } from "@/server/traceability";
import { sha256HexOfPhoto } from "@/server/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronRight, RefreshCw } from "lucide-react-native";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { prepareContractCall } from "thirdweb";

const STEPS = ["Your land", "Today", "The last 3 years", "Review"];

// What each step validates before "Next" moves on. The last step has no
// fields: saving validates the whole form.
const STEP_FIELDS: (keyof CreateAreaInput)[][] = [
  ["name", "description", "photoList", "boundaries"],
  [
    "tillageTimes",
    "tillageArea",
    "yearsUnderPractice",
    "monthsUnderPractice",
    "crop",
    "irrigated",
  ],
  [
    "residueManagement",
    "addedAmendments",
    "grewCoverCrops",
    "usedFertilizer",
    "fertilizerType",
    "fertilizerOther",
    "fertilizerYearlyAmountInKg",
  ],
  [],
];

// What the save goes through, shown in SaveProgressModal. Steps 2 to 5 are
// the userOp's, in USER_OP_STEPS order.
const SAVE_STEPS = [
  "Save area",
  "Hash data",
  "Build transaction",
  "Sign transaction",
  "Send transaction",
  "Confirm on chain",
  "Save signature",
];
const USER_OP_STEPS: UserOpStep[] = [
  "building",
  "signing",
  "sending",
  "confirming",
];

export default function RegisterAreaForm() {
  const { farmId } = useLocalSearchParams<{ farmId: string }>();
  const { token } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { bottom } = useSafeAreaInsets();

  const {
    data: existingAreaList,
    isLoading,
    isRefetching,
    isError,
    error,
    refetch,
  } = useAuthedQuery(queryKeys.areas.byFarmId(farmId), () =>
    getAreaListByFarmId(token, farmId),
  );

  const { control, handleSubmit, getValues, trigger, reset } =
    useForm<CreateAreaInput>({
      resolver: zodResolver(registerAreaSchema),
      mode: "all",
      defaultValues: {
        name: "",
        description: "",
        photoList: [],
        boundaries: [],
      },
    });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "photoList",
  });

  useCameraPhotos({
    maxPhotos: MAX_AREA_PHOTOS,
    getPhotoCount: () => getValues("photoList").length,
    onAddPhotos: append,
  });

  const [stepIndex, setStepIndex] = useState(0);
  const isLast = stepIndex === STEPS.length - 1;

  const { sendUserOp, step: userOpStep, resetStep } = useSendUserOp();
  // The save step that runs outside the userOp (save, hash, signature).
  const [saveStep, setSaveStep] = useState(0);
  const currentSaveStep = userOpStep
    ? 2 + USER_OP_STEPS.indexOf(userOpStep)
    : saveStep;

  const mutation = useAuthedMutation({
    mutationFn: async (data: CreateAreaInput) => {
      resetStep();
      setSaveStep(0);
      const area = await registerAreaInFarm(token, farmId, data);

      // Hash the original photos (the ones uploaded), not the stored copies.
      setSaveStep(1);
      const imageHashes = await Promise.all(
        data.photoList.map((photo) => sha256HexOfPhoto(photo.uri)),
      );
      const canonicalHash = await getCanonicalHash("areas", area, imageHashes);

      // Record the area's hash on chain, keyed by its id. Without
      // sponsorship the smart account pays its own gas.
      const recordTxHash = await sendUserOp([
        prepareContractCall({
          contract: farmRecordsContract,
          method: "function record(bytes32 recordId, bytes32 canonicalHash)",
          params: [uuidToRecordId(area.id), canonicalHash],
        }),
      ]);

      resetStep();
      setSaveStep(SAVE_STEPS.length - 1);
      await updateAreaSignature(token, farmId, area.id, {
        signature: recordTxHash,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.areas.byFarmId(farmId),
      });
      reset();
      router.back();
    },
  });

  // Saving validates the whole form. A rule that fails here belongs to an
  // earlier step, where its field is not on screen, so say what it is.
  const [invalidMessage, setInvalidMessage] = useState<string | null>(null);

  const save = handleSubmit(
    (area) => {
      setInvalidMessage(null);
      mutation.mutate(area);
    },
    (invalidFields) => {
      const [field, fieldError] = Object.entries(invalidFields)[0] ?? [];
      setInvalidMessage(
        fieldError?.message
          ? String(fieldError.message)
          : `Check the answer for "${field}" in an earlier step.`,
      );
    },
  );

  // Going back never validates; going forward needs the current step valid.
  const goToStep = async (target: number) => {
    if (target > stepIndex && !(await trigger(STEP_FIELDS[stepIndex]))) return;
    setStepIndex(target);
  };

  if (isLoading || isRefetching) return <LoadingScreen />;

  if (isError || !existingAreaList)
    return (
      <ScreenLayout>
        <StatusBanner
          theme="error"
          title="Something went wrong"
          description={error?.message ?? "The areas could not be loaded."}
          action={{
            icon: RefreshCw,
            label: "Retry",
            onPress: () => refetch(),
          }}
        />
      </ScreenLayout>
    );

  return (
    <ScreenLayout>
      <View className="flex-1 gap-6">
        <Stepper steps={STEPS} currentStep={stepIndex} onStepPress={goToStep} />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: bottom }}
        >
          <View className="gap-6">
            {stepIndex === 0 && (
              <AreaDetailsStep
                control={control}
                photoList={fields}
                onRemovePhoto={remove}
                farmId={farmId}
                existingAreaList={existingAreaList}
              />
            )}
            {stepIndex === 1 && <AreaTodayStep control={control} />}
            {stepIndex === 2 && <AreaHistoryStep control={control} />}
            {isLast && (
              <ReviewStep
                values={getValues()}
                onSave={save}
                isSaving={mutation.isPending}
                saveError={invalidMessage ?? mutation.error?.message}
              />
            )}

            <View className="gap-3">
              {!isLast && (
                <AppButton
                  text="Next"
                  icon={ChevronRight}
                  onPress={() => goToStep(stepIndex + 1)}
                />
              )}
              {stepIndex > 0 && (
                <AppButton
                  text="Back"
                  theme="secondary"
                  outline
                  disabled={mutation.isPending}
                  onPress={() => goToStep(stepIndex - 1)}
                />
              )}
            </View>
          </View>
        </ScrollView>
      </View>

      <SaveProgressModal
        isOpen={mutation.isPending}
        title="Saving your area"
        steps={SAVE_STEPS}
        currentStep={currentSaveStep}
      />
    </ScreenLayout>
  );
}
