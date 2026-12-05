import { useAuthedQuery } from "@/components/authedRequests";
import {
  CheckInTimeline,
  type CheckInTimelineItem,
} from "@/components/check-ins/CheckInTimeline";
import { AMENDMENT_TYPES } from "@/components/practices/register-practice/organic_amendments/models";
import { PhotoGallery } from "@/components/shared/PhotoGallery";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Box } from "@/components/ui/box";
import { Spinner } from "@/components/ui/spinner";
import { Text } from "@/components/ui/text";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getOrganicAmendmentsCheckInListByPracticeId } from "@/server/check_ins/organic_amendments";
import type { IOrganicAmendmentsCheckIn } from "@/server/models/check_ins/organic_amendments";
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
}: Pick<IOrganicAmendmentsDetails, "amendmentType" | "amendmentOther">) =>
  amendmentType === "other" && amendmentOther
    ? amendmentOther
    : AMENDMENT_TYPES[amendmentType].toLowerCase();

// The list comes newest first, so the oldest check-in is number 1. The start of
// the practice goes last.
const toTimelineItemList = (
  checkInList: IOrganicAmendmentsCheckIn[],
  startedAt: Date,
): CheckInTimelineItem[] => [
  ...checkInList.map(
    ({ checkedAt, added, coverage }, index): CheckInTimelineItem => ({
      title: `Check-in ${checkInList.length - index}`,
      date: checkedAt,
      detailList: added
        ? [
            `Added ${added.amountInKg.toLocaleString("en-US")} kg ${getAmendmentName(added)}`,
            ...(coverage ? [SPREAD_SENTENCES[coverage]] : []),
          ]
        : ["Nothing added"],
    }),
  ),
  { title: "Started organic amendments", date: startedAt, isStart: true },
];

export const OrganicAmendmentsPracticeDetails = ({
  areaId,
  practiceId,
}: OrganicAmendmentsPracticeDetailsProps) => {
  const { token } = useAuth();

  const {
    data: practice,
    isLoading: isPracticeLoading,
    isError: isPracticeError,
    error: practiceError,
    refetch: refetchPractice,
  } = useAuthedQuery(
    queryKeys.practices.organicAmendmentsById(areaId, practiceId),
    () => getOrganicAmendmentsPracticeById(token, areaId, practiceId),
  );

  const {
    data: checkInList,
    isLoading: isCheckInListLoading,
    isError: isCheckInListError,
    error: checkInListError,
    refetch: refetchCheckInList,
  } = useAuthedQuery(
    queryKeys.practices.organicAmendmentsCheckInList(areaId, practiceId),
    () =>
      getOrganicAmendmentsCheckInListByPracticeId(token, areaId, practiceId),
  );

  if (isPracticeLoading || isCheckInListLoading)
    return <Spinner size="large" />;

  if (isPracticeError || isCheckInListError) {
    return (
      <Box className="gap-3">
        {isPracticeError && (
          <StatusBanner
            theme="error"
            title="Something went wrong"
            description={practiceError.message}
            action={{
              icon: RefreshCw,
              label: "Retry",
              onPress: () => refetchPractice(),
            }}
          />
        )}
        {isCheckInListError && (
          <StatusBanner
            theme="error"
            title="Something went wrong"
            description={checkInListError.message}
            action={{
              icon: RefreshCw,
              label: "Retry",
              onPress: () => refetchCheckInList(),
            }}
          />
        )}
      </Box>
    );
  }

  return (
    <Box className="gap-6">
      {practice && checkInList && (
        <CheckInTimeline
          itemList={toTimelineItemList(checkInList, practice.startedAt)}
        />
      )}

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
