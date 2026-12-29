import type { CoverageLevel } from "@/server/models/practices";
import type { MaterialSource } from "@/server/models/practices_type/mulching";
import type { RegisterOrganicAmendmentsInput } from "@/components/practices/register-practice/organic_amendments/schemas";

export type AmendmentType = "compost" | "manure" | "other";

export type ManureAnimal =
  "cattle" | "poultry" | "pigs" | "sheep_or_goats" | "other";

export type Moisture = "wet" | "dry";

export type CreateOrganicAmendmentsInput = Omit<
  RegisterOrganicAmendmentsInput,
  "baselineEvents"
>;

// The organic_amendments_practices row, without its own ids. The backend sends
// null for a column that doesn't apply.
export interface IRawOrganicAmendmentsDetails {
  amendment_type: AmendmentType;
  amendment_other: string | null; // only when amendment_type is "other"
  manure_animal: ManureAnimal | null; // only when amendment_type is "manure"
  manure_animal_other: string | null; // only when manure_animal is "other"
  moisture: Moisture;
  source: MaterialSource;
  source_description: string | null; // only when source is "brought_in"
  amendment_amount_in_kg: number;
  coverage: CoverageLevel;
}

export interface IOrganicAmendmentsDetails {
  amendmentType: AmendmentType;
  amendmentOther?: string;
  manureAnimal?: ManureAnimal;
  manureAnimalOther?: string;
  moisture: Moisture;
  source: MaterialSource;
  sourceDescription?: string;
  amendmentAmountInKg: number;
  coverage: CoverageLevel;
}
