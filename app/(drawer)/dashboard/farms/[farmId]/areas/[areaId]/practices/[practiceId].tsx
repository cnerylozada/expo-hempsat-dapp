import { CirclePlus, RefreshCw } from "lucide-react-native";
import { useAuthedQuery } from "@/components/authedRequests";
import { LoadingScreen } from "@/components/LoadingScreen";
import { MulchingStartDetails } from "@/components/practices/details/MulchingStartDetails";
import { PracticeCard } from "@/components/practices/PracticeCard";
import { PRACTICE_FLOW_STEPS } from "@/components/practices/utils";
import { ScreenLayout } from "@/components/ScreenLayout";
import { AppButton } from "@/components/shared/AppButton";
import { FlowProgress } from "@/components/shared/FlowProgress";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { formatDate } from "@/components/shared/utils";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getMulchingPracticeById } from "@/server/practices_type/mulching";
import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PracticeDetail() {
  const { areaId, practiceId } = useLocalSearchParams<{
    farmId: string;
    areaId: string;
    practiceId: string;
  }>();
  const { token } = useAuth();
  const { bottom } = useSafeAreaInsets();

  const {
    data: practice,
    isLoading,
    isRefetching,
    isError,
    error,
    refetch,
  } = useAuthedQuery(queryKeys.practices.mulchingById(areaId, practiceId), () =>
    getMulchingPracticeById(token, areaId, practiceId),
  );

  if (isLoading || isRefetching) return <LoadingScreen />;

  // The dates the practice already has replace the generic subtitles.
  const [start, checkIn, close] = PRACTICE_FLOW_STEPS;
  const steps = practice
    ? [
        { ...start, shortSubtitle: formatDate(practice.startedAt) },
        checkIn,
        {
          ...close,
          shortSubtitle: practice.finishedAt
            ? formatDate(practice.finishedAt)
            : close.shortSubtitle,
        },
      ]
    : PRACTICE_FLOW_STEPS;

  return (
    <ScreenLayout>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottom }}
      >
        <View className="gap-6">
          {isError && (
            <StatusBanner
              theme="error"
              title="Something went wrong"
              description={error.message}
              action={{
                icon: RefreshCw,
                label: "Retry",
                onPress: () => refetch(),
              }}
            />
          )}

          {practice && (
            <>
              <FlowProgress
                variant="compact"
                steps={steps}
                currentStep={practice.finishedAt ? steps.length : 1}
              />

              <PracticeCard practiceSummary={practice} />

              {!practice.finishedAt && (
                <AppButton text="Add a check-in" icon={CirclePlus} />
              )}

              {practice.type === "mulching" && (
                <MulchingStartDetails
                  details={practice.details}
                  photoList={practice.photoList}
                />
              )}
            </>
          )}
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}
