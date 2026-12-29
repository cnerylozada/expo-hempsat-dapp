import {
  BASELINE_EVENTS,
  BURN_MATERIALS,
  MATERIAL_SOURCES,
} from "@/components/practices/register-practice/mulching/models";
import {
  AMENDMENT_TYPES,
  MANURE_ANIMALS,
  MOISTURES,
} from "@/components/practices/register-practice/organic_amendments/models";
import { FieldRow } from "@/components/shared/FieldRow";
import {
  COVERAGE_LEVELS,
  FERTILIZER_TYPES,
  TILLAGE_TIMES,
} from "@/components/shared/models";
import { StatusBanner } from "@/components/shared/StatusBanner";
import { formatDate } from "@/components/shared/utils";
import { Box } from "@/components/ui/box";
import type { RegisterOrganicAmendmentsCheckInInput } from "./schemas";

export const ReviewStep = ({
  values,
}: {
  values: RegisterOrganicAmendmentsCheckInInput;
}) => (
  <>
    <Box className="gap-3 rounded-xl border border-border bg-card p-4">
      <FieldRow label="Date" value={formatDate(values.checkedAt)} />
      <FieldRow label="Photos" value={`${values.photoList.length}`} />

      {values.appliedAmendment &&
        values.amendmentAddedAt &&
        values.amendmentType && (
          <>
            <FieldRow
              label="Applied"
              value={formatDate(values.amendmentAddedAt)}
            />
            <FieldRow
              label="Type"
              value={
                values.amendmentType === "other"
                  ? (values.amendmentOther ?? "")
                  : AMENDMENT_TYPES[values.amendmentType]
              }
            />
            {values.amendmentType === "manure" && values.manureAnimal && (
              <FieldRow
                label="Animals"
                value={
                  values.manureAnimal === "other"
                    ? (values.manureAnimalOther ?? "")
                    : MANURE_ANIMALS[values.manureAnimal]
                }
              />
            )}
            {values.moisture && (
              <FieldRow label="Moisture" value={MOISTURES[values.moisture]} />
            )}
            {values.source && (
              <FieldRow
                label="Source"
                value={
                  values.source === "brought_in"
                    ? (values.sourceDescription ?? "")
                    : MATERIAL_SOURCES[values.source]
                }
              />
            )}
            <FieldRow
              label="Amount"
              value={`${values.amendmentAmountInKg} kg`}
            />
            {values.coverage && (
              <FieldRow
                label="Coverage"
                value={COVERAGE_LEVELS[values.coverage]}
              />
            )}
          </>
        )}
      {!values.appliedAmendment && (
        <FieldRow label="Applied" value="Nothing applied" />
      )}

      {values.events.includes("none") && (
        <FieldRow label="Since last check-in" value={BASELINE_EVENTS.none} />
      )}
      {values.cropPlanted && values.plantedAt && (
        <FieldRow label="Planted" value={formatDate(values.plantedAt)} />
      )}
      {values.tillage && (
        <FieldRow
          label={BASELINE_EVENTS.tillage}
          value={`${formatDate(values.tillage.at)}, ${TILLAGE_TIMES[values.tillage.times]} ${values.tillage.times === 1 ? "time" : "times"}, ${COVERAGE_LEVELS[values.tillage.area]}`}
        />
      )}
      {values.fertilizer && (
        <FieldRow
          label={BASELINE_EVENTS.fertilizer}
          value={`${formatDate(values.fertilizer.at)}, ${
            values.fertilizer.type === "other"
              ? values.fertilizer.other
              : FERTILIZER_TYPES[values.fertilizer.type]
          }, ${values.fertilizer.amountInKg} kg`}
        />
      )}
      {values.burning && (
        <FieldRow
          label={BASELINE_EVENTS.burning}
          value={`${formatDate(values.burning.at)}, ${
            values.burning.material === "other"
              ? values.burning.other
              : BURN_MATERIALS[values.burning.material]
          }, ${COVERAGE_LEVELS[values.burning.area]}`}
        />
      )}
    </Box>

    <StatusBanner
      theme="warning"
      title="Check before you save"
      description="Once saved, this check-in can't be changed."
    />
  </>
);
