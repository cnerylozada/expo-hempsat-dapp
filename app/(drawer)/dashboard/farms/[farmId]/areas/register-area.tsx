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
import { useCameraPhotos, useSendUserOp } from "@/components/shared/hooks";
import {
  SaveProgressModal,
  type SaveStep,
} from "@/components/shared/SaveProgressModal";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Stepper } from "@/components/shared/Stepper";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import {
  getAreaListByFarmId,
  registerAreaInFarm,
  updateAreaSignature,
} from "@/server/areas";
import { CreateAreaInput } from "@/server/models/areas";
import { getCanonicalHash, prepareRecordTx } from "@/server/traceability";
import { sha256HexOfPhoto } from "@/server/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronRight, RefreshCw } from "lucide-react-native";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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

  const {
    control,
    handleSubmit,
    getValues,
    trigger,
    reset,
    formState: { isValid },
  } = useForm<CreateAreaInput>({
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

  const { sendUserOp, userOpStep, resetUserOpStep } = useSendUserOp();
  // The save step that runs outside the userOp (save, hash, signature).
  const [saveStep, setSaveStep] = useState<SaveStep>("saving");

  const mutation = useAuthedMutation({
    mutationFn: async (data: CreateAreaInput) => {
      resetUserOpStep();
      setSaveStep("saving");
      const newArea = await registerAreaInFarm(token, farmId, data);

      // Hash the original photos (the ones uploaded), not the stored copies.
      setSaveStep("hashing");
      const imageHashes = await Promise.all(
        data.photoList.map((photo) => sha256HexOfPhoto(photo.uri)),
      );
      const canonicalHash = await getCanonicalHash(
        "areas",
        newArea,
        imageHashes,
      );

      // Record the area's hash on chain, keyed by its id. Without
      // sponsorship the smart account pays its own gas.
      const recordTxHash = await sendUserOp([
        prepareRecordTx(newArea.id, canonicalHash),
      ]);

      resetUserOpStep();
      setSaveStep("saving_signature");
      await updateAreaSignature(token, farmId, newArea.id, {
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

  const save = handleSubmit((area) => mutation.mutate(area));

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
                isValid={isValid}
                isSaving={mutation.isPending}
                saveError={mutation.error?.message}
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
        currentStep={userOpStep ?? saveStep}
      />
    </ScreenLayout>
  );
}
