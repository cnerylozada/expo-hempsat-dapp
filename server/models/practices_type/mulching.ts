import type { CoverageLevel } from "@/server/models/practices";
import type { RegisterPracticeInput } from "@/components/practices/register-practice/mulching/schemas";

// Column types that only the mulching_practices table uses.
export type MulchMaterial =
  "crop_residue" | "straw_or_hay" | "leaves_and_cuttings" | "other";

export type MaterialState = "fresh_green" | "dry";

export type MaterialSource = "this_farm" | "brought_in";

export type BurnMaterial = "crop_residue" | "weeds_or_brush" | "other";

// baselineEvents only decides which groups the form shows, it is not sent.
export type CreateMulchingInput = Omit<RegisterPracticeInput, "baselineEvents">;

// The mulching_practices row, without its own ids (id, practice_id, practice_type).
export interface IRawMulchingDetails {
  material: MulchMaterial;
  material_other?: string; // only when material is "other"
  material_state: MaterialState;
  source: MaterialSource;
  source_description?: string; // only when source is "brought_in"
  mulch_amount_in_kg: number;
  coverage: CoverageLevel;
}

export interface IMulchingDetails {
  material: MulchMaterial;
  materialOther?: string;
  materialState: MaterialState;
  source: MaterialSource;
  sourceDescription?: string;
  mulchAmountInKg: number;
  coverage: CoverageLevel;
}
