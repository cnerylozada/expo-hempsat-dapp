import { useAuthedQuery } from "@/components/authedRequests";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ClosureDetails } from "@/components/practices/details/ClosureDetails";
import { MulchingPracticeDetails } from "@/components/practices/details/MulchingPracticeDetails";
import { OrganicAmendmentsPracticeDetails } from "@/components/practices/details/OrganicAmendmentsPracticeDetails";
import { PracticeActions } from "@/components/practices/PracticeActions";
import { PracticeCard } from "@/components/practices/PracticeCard";
import { PRACTICE_FLOW_STEPS } from "@/components/practices/utils";
import { ScreenLayout } from "@/components/ScreenLayout";
import { FlowProgress } from "@/components/shared/FlowProgress";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getPracticeListByAreaId } from "@/server/practices";
import { useLocalSearchParams } from "expo-router";
import { RefreshCw } from "lucide-react-native";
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

  // The summary is already cached by the area's practice list.
  const { data, isLoading, isRefetching, isError, error, refetch } =
    useAuthedQuery(queryKeys.practices.byAreaId(areaId), () =>
      getPracticeListByAreaId(token, areaId),
    );
  const practice = data?.find((item) => item.id === practiceId);

  if (isLoading || isRefetching) return <LoadingScreen />;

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
                steps={PRACTICE_FLOW_STEPS}
                // A finished practice is past the last step, so all three show done.
                currentStep={
                  practice.finishedAt ? PRACTICE_FLOW_STEPS.length : 1
                }
              />
              <PracticeCard practiceSummary={practice} />

              {practice.finishedAt ? (
                <ClosureDetails areaId={areaId} practiceId={practiceId} />
              ) : (
                <PracticeActions type={practice.type} />
              )}

              {practice.type === "mulching" && (
                <MulchingPracticeDetails
                  areaId={areaId}
                  practiceId={practiceId}
                />
              )}
              {practice.type === "organic_amendments" && (
                <OrganicAmendmentsPracticeDetails
                  areaId={areaId}
                  practiceId={practiceId}
                />
              )}
            </>
          )}
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}
