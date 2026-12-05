import type { RegisterMulchingCheckInInput } from "@/components/check-ins/mulching/schemas";
import type { CoverageLevel } from "@/server/models/practices";
import type { MulchMaterial } from "@/server/models/practices_type/mulching";

// addedMulch, events and cropPlanted only decide what the form shows, and "None left" is
// sent by leaving mulchRemaining out.
export type CreateMulchingCheckInInput = Omit<
  RegisterMulchingCheckInInput,
  "addedMulch" | "events" | "cropPlanted" | "mulchRemaining"
> & { mulchRemaining?: CoverageLevel };

// What a check-in added. amount_in_kg and material come together, and
// material_other is set only when material is "other".
export interface IRawMulchingCheckInAdded {
  amount_in_kg: number;
  material: MulchMaterial;
  material_other: string | null;
}

export interface IMulchingCheckInAdded {
  amountInKg: number;
  material: MulchMaterial;
  materialOther: string | null;
}

// One row of the timeline. `added` is null when no mulch was added, and
// `mulch_remaining` is null for "None left".
export interface IRawMulchingCheckIn {
  id: string;
  checked_at: string;
  added: IRawMulchingCheckInAdded | null;
  mulch_remaining: CoverageLevel | null;
}

export interface IMulchingCheckIn {
  id: string;
  checkedAt: Date;
  added: IMulchingCheckInAdded | null;
  mulchRemaining: CoverageLevel | null;
}
