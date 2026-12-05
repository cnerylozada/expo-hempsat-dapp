import type { RegisterOrganicAmendmentsCheckInInput } from "@/components/check-ins/organic_amendments/schemas";
import type { CoverageLevel } from "@/server/models/practices";
import type {
  AmendmentType,
  ManureAnimal,
} from "@/server/models/practices_type/organic_amendments";

// appliedAmendment, events and cropPlanted only decide what the form shows,
// they are not sent.
export type CreateOrganicAmendmentsCheckInInput = Omit<
  RegisterOrganicAmendmentsCheckInInput,
  "appliedAmendment" | "events" | "cropPlanted"
>;

// What a check-in added. A column that doesn't apply is null: amendment_other
// only when amendment_type is "other", manure_animal only for "manure", and
// manure_animal_other only when manure_animal is "other".
export interface IRawOrganicAmendmentsCheckInAdded {
  amount_in_kg: number;
  amendment_type: AmendmentType;
  amendment_other: string | null;
  manure_animal: ManureAnimal | null;
  manure_animal_other: string | null;
}

export interface IOrganicAmendmentsCheckInAdded {
  amountInKg: number;
  amendmentType: AmendmentType;
  amendmentOther?: string;
  manureAnimal?: ManureAnimal;
  manureAnimalOther?: string;
}

// One row of the timeline. `added` and `coverage` are both null when nothing
// was added.
export interface IRawOrganicAmendmentsCheckIn {
  id: string;
  checked_at: string;
  added: IRawOrganicAmendmentsCheckInAdded | null;
  coverage: CoverageLevel | null;
}

export interface IOrganicAmendmentsCheckIn {
  id: string;
  checkedAt: Date;
  added: IOrganicAmendmentsCheckInAdded | null;
  coverage: CoverageLevel | null;
}
