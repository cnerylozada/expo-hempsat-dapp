import { MULCH_MATERIALS } from "@/components/practices/register-practice/mulching/models";
import { PhotoGallery } from "@/components/shared/PhotoGallery";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import type { CoverageLevel } from "@/server/models/practices";
import type { IMulchingDetails } from "@/server/models/practices_type/mulching";

export type MulchingStartDetailsProps = {
  details: IMulchingDetails;
  photoList: string[];
};

const COVERAGE_SENTENCES: Record<CoverageLevel, string> = {
  all: "Covered all of the area",
  about_half: "Covered about half the area",
  small_part: "Covered a small part of the area",
};

export const MulchingStartDetails = ({
  details,
  photoList,
}: MulchingStartDetailsProps) => {
  // "other" is described in the farmer's own words.
  const material =
    details.material === "other" && details.materialOther
      ? details.materialOther
      : MULCH_MATERIALS[details.material].toLowerCase();

  return (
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
  );
};
