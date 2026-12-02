import { useAuthedQuery } from "@/components/authedRequests";
import { FarmCard } from "@/components/farms/FarmCard";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ScreenLayout } from "@/components/ScreenLayout";
import { AppButton } from "@/components/shared/AppButton";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getMyFarmList } from "@/server/farms";
import { Link } from "expo-router";
import { CirclePlus, RefreshCw } from "lucide-react-native";
import { FlatList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// The space between cards is its own view: a `gap` in the list's content
// container did not show up next to the inline paddingBottom.
const CardSeparator = () => <View className="h-6" />;

export default function FarmsScreen() {
  const { token } = useAuth();
  const { bottom } = useSafeAreaInsets();

  const { data, isLoading, isError, error, refetch, isRefetching } =
    useAuthedQuery(queryKeys.farms.myFarms, () => getMyFarmList(token));

  if (isLoading || isRefetching) return <LoadingScreen />;

  return (
    <ScreenLayout>
      <View className="flex-1 gap-6">
        <Link href={"/(drawer)/dashboard/farms/register-farm"} asChild>
          <AppButton text="Register new farm" icon={CirclePlus} />
        </Link>

        {isError && (
          <StatusBanner
            theme="error"
            title="Something went wrong"
            description={error.message}
            action={{
              icon: RefreshCw,
              label: isRefetching ? "Retrying..." : "Retry",
              onPress: () => refetch(),
            }}
          />
        )}

        {!isError &&
          (data?.length === 0 ? (
            <StatusBanner
              theme="warning"
              title="No farms registered yet"
              description='Tap "Register new farm" above to add your first one.'
            />
          ) : (
            <FlatList
              className="flex-1"
              contentContainerStyle={{ paddingBottom: bottom }}
              ItemSeparatorComponent={CardSeparator}
              data={data}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Link
                  key={item.id}
                  asChild
                  href={{
                    pathname: "/(drawer)/dashboard/farms/[farmId]/(tabs)",
                    params: { farmId: item.id },
                  }}
                >
                  <FarmCard farmItem={item} />
                </Link>
              )}
            />
          ))}
      </View>
    </ScreenLayout>
  );
}
