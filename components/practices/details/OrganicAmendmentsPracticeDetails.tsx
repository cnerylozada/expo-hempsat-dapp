import { useAuthedQuery } from "@/components/authedRequests";
import { AMENDMENT_TYPES } from "@/components/practices/register-practice/organic_amendments/models";
import { PhotoGallery } from "@/components/shared/PhotoGallery";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Box } from "@/components/ui/box";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import type { CoverageLevel } from "@/server/models/practices";
import type { IOrganicAmendmentsDetails } from "@/server/models/practices_type/organic_amendments";
import { getOrganicAmendmentsPracticeById } from "@/server/practices_type/organic_amendments";
import { RefreshCw } from "lucide-react-native";

export type OrganicAmendmentsPracticeDetailsProps = {
  areaId: string;
  practiceId: string;
};

const SPREAD_SENTENCES: Record<CoverageLevel, string> = {
  all: "Spread on all the area",
  about_half: "Spread on about half the area",
  small_part: "Spread on a small part of the area",
};

// "other" is described in the farmer's own words.
const getAmendmentName = ({
  amendmentType,
  amendmentOther,
}: IOrganicAmendmentsDetails) =>
  amendmentType === "other" && amendmentOther
    ? amendmentOther
    : AMENDMENT_TYPES[amendmentType].toLowerCase();

export const OrganicAmendmentsPracticeDetails = ({
  areaId,
  practiceId,
}: OrganicAmendmentsPracticeDetailsProps) => {
  const { token } = useAuth();

  const {
    data: practice,
    isLoading,
    isError,
    error,
    refetch,
  } = useAuthedQuery(
    queryKeys.practices.organicAmendmentsById(areaId, practiceId),
    () => getOrganicAmendmentsPracticeById(token, areaId, practiceId),
  );

  if (isLoading) return <Spinner size="large" />;

  if (isError) {
    return (
      <StatusBanner
        theme="error"
        title="Something went wrong"
        description={error.message}
        action={{ icon: RefreshCw, label: "Retry", onPress: () => refetch() }}
      />
    );
  }

  return (
    <Box className="gap-6">
      {practice && (
        <Box className="gap-3">
          <Text
            size="sm"
            bold
            className="uppercase tracking-wider text-muted-foreground"
          >
            How you started organic amendments
          </Text>

          <Box className="gap-4 rounded-2xl border border-border bg-card p-4">
            <Box className="gap-1">
              <Text size="xl" bold className="text-foreground">
                {practice.details.amendmentAmountInKg.toLocaleString("en-US")}{" "}
                kg {getAmendmentName(practice.details)}
              </Text>
              <Text className="text-muted-foreground">
                {SPREAD_SENTENCES[practice.details.coverage]}
              </Text>
            </Box>

            {practice.photoList.length > 0 && (
              <PhotoGallery uris={practice.photoList} />
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
};
