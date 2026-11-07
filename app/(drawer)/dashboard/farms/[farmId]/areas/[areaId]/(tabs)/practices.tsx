import { useAuthedQuery } from "@/components/authedRequests";
import { LoadingScreen } from "@/components/LoadingScreen";
import { PracticeCard } from "@/components/practices/PracticeCard";
import { AppButton } from "@/components/shared/AppButton";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getPracticeListByAreaId } from "@/server/practices";
import { Link, router, useGlobalSearchParams } from "expo-router";
import { FlatList, View } from "react-native";

export default function AreaPractices() {
  const { farmId, areaId } = useGlobalSearchParams<{
    farmId: string;
    areaId: string;
  }>();

  const { token } = useAuth();

  const { data, isLoading, isError, error, refetch, isRefetching } =
    useAuthedQuery(queryKeys.practices.byAreaId(areaId), () =>
      getPracticeListByAreaId(token, areaId),
    );

  if (isLoading || isRefetching) return <LoadingScreen />;

  // A practice with no finish date is still running; only one at a time.
  const hasActivePractice = data?.some((p) => p.finishedAt === null) ?? false;

  return (
    <View className="flex-1 gap-6">
      {hasActivePractice ? (
        <View className="gap-3">
          <AppButton
            text="Start a new practice"
            icon="add-circle-outline"
            disabled
          />
          <StatusBanner
            theme="warning"
            title="A practice is in progress"
            description="Finish it before starting a new one."
          />
        </View>
      ) : (
        <Link
          href={{
            pathname:
              "/(drawer)/dashboard/farms/[farmId]/areas/[areaId]/practices/register-summary",
            params: { farmId, areaId },
          }}
          asChild
        >
          <AppButton text="Start a new practice" icon="add-circle-outline" />
        </Link>
      )}

      {isError && (
        <StatusBanner
          theme="error"
          title="Something went wrong"
          description={error.message}
          action={{
            icon: "refresh",
            label: isRefetching ? "Retrying..." : "Retry",
            onPress: () => refetch(),
          }}
        />
      )}

      {!isError &&
        (data?.length === 0 ? (
          <StatusBanner
            theme="warning"
            title="No practices yet"
            description='Tap "Start a new practice" above to begin the first one.'
          />
        ) : (
          <FlatList
            className="flex-1"
            contentContainerClassName="gap-6"
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <PracticeCard
                practiceSummary={item}
                onPress={() =>
                  router.push({
                    pathname:
                      "/(drawer)/dashboard/farms/[farmId]/areas/[areaId]/practices/[practiceId]",
                    params: { farmId, areaId, practiceId: item.id },
                  })
                }
              />
            )}
          />
        ))}
    </View>
  );
}
