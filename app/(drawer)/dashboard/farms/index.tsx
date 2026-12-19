import { useAuthedQuery } from "@/components/authedRequests";
import { FarmCard } from "@/components/farms/FarmCard";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ScreenLayout } from "@/components/ScreenLayout";
import { AppButton } from "@/components/shared/AppButton";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getMyFarmList } from "@/server/farms";
import { getMyUser } from "@/server/users";
import { Link, router } from "expo-router";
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
  const { data: user, isLoading: isUserLoading } = useAuthedQuery(
    queryKeys.users.myUser,
    () => getMyUser(token),
  );

  // Only a user who passed the KYC (inquiryId set) can register a farm.
  const isVerified = !!user?.inquiryId;

  if (isLoading || isRefetching || isUserLoading) return <LoadingScreen />;

  return (
    <ScreenLayout>
      <View className="flex-1 gap-6">
        <View className="gap-3">
          <Link href={"/(drawer)/dashboard/farms/register-farm"} asChild>
            <AppButton
              text="Register new farm"
              icon={CirclePlus}
              disabled={!isVerified}
            />
          </Link>
          {!isVerified && (
            <StatusBanner
              theme="warning"
              title="Verify your identity first"
              description="You need to verify your identity before you can register a farm."
              action={{
                onPress: () =>
                  router.push(
                    "/(drawer)/dashboard/identification/validate-id-card",
                  ),
              }}
            />
          )}
        </View>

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
              renderItem={({ item }) => <FarmCard farmItem={item} />}
            />
          ))}
      </View>
    </ScreenLayout>
  );
}
