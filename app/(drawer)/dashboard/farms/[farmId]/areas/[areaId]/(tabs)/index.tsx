import { Images, Leaf, RefreshCw } from "lucide-react-native";
import { useAuthedQuery } from "@/components/authedRequests";
import { LoadingScreen } from "@/components/LoadingScreen";
import { CardContainer } from "@/components/shared/CardContainer";
import { FieldRow } from "@/components/shared/FieldRow";
import { TILLAGE_PRACTICES } from "@/components/shared/models";
import { PhotoGallery } from "@/components/shared/PhotoGallery";
import { SectionTitle } from "@/components/shared/SectionTitle";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { VerifiedOnChainBanner } from "@/components/shared/VerifiedOnChainBanner";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getAreaById } from "@/server/areas";
import { CROPS } from "@/server/models/farms";
import { useGlobalSearchParams, useNavigation } from "expo-router";
import { useEffect } from "react";
import { ScrollView, View } from "react-native";
import { useActiveAccount } from "thirdweb/react";

export default function AreaDetail() {
  const { farmId, areaId } = useGlobalSearchParams<{
    farmId: string;
    areaId: string;
  }>();
  const { token } = useAuth();
  // With accountAbstraction on, the active account is the smart account.
  const smartAccount = useActiveAccount()?.address;
  const navigation = useNavigation(
    "/(drawer)/dashboard/farms/[farmId]/areas/[areaId]",
  );

  const {
    data: area,
    isLoading,
    isRefetching,
    isError,
    error,
    refetch,
  } = useAuthedQuery(queryKeys.areas.byId(farmId, areaId), () =>
    getAreaById(token, farmId, areaId, smartAccount),
  );

  useEffect(() => {
    if (area?.name) {
      navigation.setOptions({ title: area.name });
    }
  }, [area?.name, navigation]);

  if (isLoading || isRefetching) return <LoadingScreen />;

  return (
    <ScrollView className="flex-1" contentContainerClassName="gap-6">
      <View className="gap-3">
        <SectionTitle title="Details" icon={Leaf} />

        {isError ? (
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
        ) : (
          area && (
            <>
              {area.isVerified && <VerifiedOnChainBanner />}

              <CardContainer>
                <Box className="gap-3 p-4">
                  <FieldRow label="Name" value={area.name} emphasis />
                  <FieldRow label="Description" value={area.description} />
                  <FieldRow label="Crop" value={CROPS[area.crop]} />
                  <FieldRow
                    label="Tillage"
                    value={TILLAGE_PRACTICES[area.tillagePractice].label}
                  />
                  <FieldRow
                    label="Months practicing"
                    value={String(area.monthsUnderPractice)}
                  />
                  <FieldRow
                    label="Registered"
                    value={formatDate(area.createdAt)}
                  />
                </Box>
              </CardContainer>
            </>
          )
        )}
      </View>

      {!isError && area && area.photoList.length > 0 && (
        <View className="gap-3">
          <SectionTitle title="Photos" icon={Images} />
          <PhotoGallery uris={area.photoList} />
        </View>
      )}
    </ScrollView>
  );
}
