import { CheckInTimeline } from "@/components/check-ins/CheckInTimeline";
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
import type { CoverageLevel } from "@/server/models/practices";

export type MulchingPracticeDetailsProps = {
  areaId: string;
  practiceId: string;
};

const COVERAGE_SENTENCES: Record<CoverageLevel, string> = {
  all: "Covered all of the area",
  about_half: "Covered about half the area",
  small_part: "Covered a small part of the area",
};

export const MulchingPracticeDetails = ({
  areaId,
  practiceId,
}: MulchingPracticeDetailsProps) => {
  const { token } = useAuth();

  const {
    data: practice,
    isLoading,
    isError,
    error,
    refetch,
  } = useAuthedQuery(queryKeys.practices.mulchingById(areaId, practiceId), () =>
    getMulchingPracticeById(token, areaId, practiceId),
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

  if (!practice) return null;

  const { details, photoList } = practice;

  // "other" is described in the farmer's own words.
  const material =
    details.material === "other" && details.materialOther
      ? details.materialOther
      : MULCH_MATERIALS[details.material].toLowerCase();

  return (
    <Box className="gap-6">
      <CheckInTimeline />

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
              {details.mulchAmountInKg} kg {material}
            </Text>
            <Text className="text-muted-foreground">
              {COVERAGE_SENTENCES[details.coverage]}
            </Text>
          </Box>

          {photoList.length > 0 && <PhotoGallery uris={photoList} />}

          <Text className="text-muted-foreground">
            Take your check-in photos from these same spots.
          </Text>
        </Box>
      </Box>
    </Box>
  );
};
