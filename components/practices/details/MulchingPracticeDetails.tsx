import {
  CheckInTimeline,
  type CheckInTimelineItem,
} from "@/components/check-ins/CheckInTimeline";
import { useAuthedQuery } from "@/components/authedRequests";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { Spinner } from "@/components/ui/spinner";
import { queryKeys } from "@/libs/queryKeys";
import { useAuth } from "@/providers/AuthProvider";
import { getMulchingPracticeById } from "@/server/practices_type/mulching";
import { RefreshCw } from "lucide-react-native";
import { MULCH_MATERIALS } from "@/components/practices/register-practice/mulching/models";
import { PhotoGallery } from "@/components/shared/PhotoGallery";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { getMulchingCheckInListByPracticeId } from "@/server/check_ins/mulching";
import type { IMulchingCheckIn } from "@/server/models/check_ins/mulching";
import type { CoverageLevel } from "@/server/models/practices";
import type { MulchMaterial } from "@/server/models/practices_type/mulching";

export type MulchingPracticeDetailsProps = {
  areaId: string;
  practiceId: string;
};

const COVERAGE_SENTENCES: Record<CoverageLevel, string> = {
  all: "Covered all of the area",
  about_half: "Covered about half the area",
  small_part: "Covered a small part of the area",
};

const REMAINING_SENTENCES: Record<CoverageLevel, string> = {
  all: "Still covers all the area",
  about_half: "Still covers about half the area",
  small_part: "Still covers a small part of the area",
};

// "other" is described in the farmer's own words.
const getMaterialName = (
  material: MulchMaterial,
  materialOther: string | null,
) =>
  material === "other" && materialOther
    ? materialOther
    : MULCH_MATERIALS[material].toLowerCase();

// The list comes newest first, so the oldest check-in is number 1. The start of
// the practice goes last.
const toTimelineItemList = (
  checkInList: IMulchingCheckIn[],
  startedAt: Date,
): CheckInTimelineItem[] => [
  ...checkInList.map(
    ({ checkedAt, added, mulchRemaining }, index): CheckInTimelineItem => ({
      title: `Check-in ${checkInList.length - index}`,
      date: checkedAt,
      detailList: [
        added
          ? `Added ${added.amountInKg} kg ${getMaterialName(added.material, added.materialOther)}`
          : "No mulch added",
        mulchRemaining ? REMAINING_SENTENCES[mulchRemaining] : "No mulch left",
      ],
    }),
  ),
  { title: "Started mulching", date: startedAt, isStart: true },
];

export const MulchingPracticeDetails = ({
  areaId,
  practiceId,
}: MulchingPracticeDetailsProps) => {
  const { token } = useAuth();

  const {
    data: practice,
    isLoading: isPracticeLoading,
    isError: isPracticeError,
    error: practiceError,
    refetch: refetchPractice,
  } = useAuthedQuery(queryKeys.practices.mulchingById(areaId, practiceId), () =>
    getMulchingPracticeById(token, areaId, practiceId),
  );

  const {
    data: checkInList,
    isLoading: isCheckInListLoading,
    isError: isCheckInListError,
    error: checkInListError,
    refetch: refetchCheckInList,
  } = useAuthedQuery(
    queryKeys.practices.mulchingCheckInList(areaId, practiceId),
    () => getMulchingCheckInListByPracticeId(token, areaId, practiceId),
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
            How you started mulching
          </Text>

          <Box className="gap-4 rounded-2xl border border-border bg-card p-4">
            <Box className="gap-1">
              <Text size="xl" bold className="text-foreground">
                {practice.details.mulchAmountInKg} kg{" "}
                {getMaterialName(
                  practice.details.material,
                  practice.details.materialOther ?? null,
                )}
              </Text>
              <Text className="text-muted-foreground">
                {COVERAGE_SENTENCES[practice.details.coverage]}
              </Text>
            </Box>

            {practice.photoList.length > 0 && (
              <PhotoGallery uris={practice.photoList} />
            )}

            <Text className="text-muted-foreground">
              Take your check-in photos from these same spots.
            </Text>
          </Box>
        </Box>
      )}
    </Box>
  );
};
