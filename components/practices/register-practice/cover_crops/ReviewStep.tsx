import {
  BASELINE_EVENTS,
  BURN_MATERIALS,
} from "@/components/practices/register-practice/mulching/models";
import { CardContainer } from "@/components/shared/CardContainer";
import { FieldRow } from "@/components/shared/FieldRow";
import {
  COVERAGE_LEVELS,
  FERTILIZER_TYPES,
  TILLAGE_TIMES,
} from "@/components/shared/models";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import { CROPS } from "@/server/models/farms";
import { COVER_CROP_SPECIES, hasOtherSpecies, SOWING_PATTERNS } from "./models";
import type { RegisterCoverCropsInput } from "./schemas";

export const ReviewStep = ({ values }: { values: RegisterCoverCropsInput }) => (
  <>
    <CardContainer>
      <Box className="gap-3 p-4">
        <FieldRow label="Main crop" value={CROPS[values.crop]} />
        <FieldRow
          label="Planted"
          value={values.plantedAt ? formatDate(values.plantedAt) : "Not yet"}
        />
        <FieldRow label="Sown" value={formatDate(values.startedAt)} />
        <FieldRow
          label="Cover crop"
          value={[
            ...values.species
              .filter((species) => !hasOtherSpecies([species]))
              .map((species) => COVER_CROP_SPECIES[species]),
            ...(hasOtherSpecies(values.species) ? [values.speciesOther] : []),
          ].join(", ")}
        />
        <FieldRow
          label="How it was sown"
          value={SOWING_PATTERNS[values.sowingPattern]}
        />
        <FieldRow label="Coverage" value={COVERAGE_LEVELS[values.coverage]} />
        <FieldRow label="Photos" value={`${values.photoList.length}`} />
        {values.baselineEvents.includes("none") && (
          <FieldRow label="Since baseline" value={BASELINE_EVENTS.none} />
        )}
        {values.tillage && (
          <FieldRow
            label={BASELINE_EVENTS.tillage}
            value={`Times: ${TILLAGE_TIMES[values.tillage.times]}, ${COVERAGE_LEVELS[values.tillage.area]}`}
          />
        )}
        {values.fertilizer && (
          <FieldRow
            label={BASELINE_EVENTS.fertilizer}
            value={`${
              values.fertilizer.type === "other"
                ? values.fertilizer.other
                : FERTILIZER_TYPES[values.fertilizer.type]
            }, ${values.fertilizer.amountInKg} kg`}
          />
        )}
        {values.burning && (
          <FieldRow
            label={BASELINE_EVENTS.burning}
            value={`${
              values.burning.material === "other"
                ? values.burning.other
                : BURN_MATERIALS[values.burning.material]
            }, ${COVERAGE_LEVELS[values.burning.area]}`}
          />
        )}
      </Box>
    </CardContainer>

    <StatusBanner
      theme="warning"
      title="Check before you save"
      description="Once saved, the start of this practice can't be changed."
    />
  </>
);
