import type { RegisterPracticeInput } from "@/components/practices/register-practice/mulching/schemas";
import type { Crop, TillagePractice } from "@/server/models/farms";

export type PracticeType = "mulching" | "organic_amendments" | "cover_crops";

export type MulchMaterial =
  "crop_residue" | "straw_or_hay" | "leaves_and_cuttings" | "other";

export type MaterialState = "fresh_green" | "dry";

export type MaterialSource = "this_farm" | "brought_in";

export type CoverageLevel = "all" | "about_half" | "small_part";

export type FertilizerType = "urea" | "npk" | "other";

export type TillageTool = "hand_hoe" | "animal_plow" | "tractor";

// baselineEvents only decides which groups the form shows, it is not sent.
export type CreateMulchingInput = Omit<RegisterPracticeInput, "baselineEvents">;

export interface IRawPracticeSummary {
  id: string;
  type: PracticeType;
  crop: Crop;
  started_at: string;
  finished_at: string | null; // null while the practice is still active
  tillage_practice: TillagePractice;
  created_at: string;
}

export interface IPracticeSummary extends Omit<
  IRawPracticeSummary,
  "started_at" | "finished_at" | "tillage_practice" | "created_at"
> {
  startedAt: Date;
  finishedAt: Date | null; // null while the practice is still active
  tillagePractice: TillagePractice;
  createdAt: Date;
}
