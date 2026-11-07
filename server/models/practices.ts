import type { Crop, TillagePractice } from "@/server/models/farms";
import type {
  IMulchingDetails,
  IRawMulchingDetails,
} from "@/server/models/practices_type/mulching";

// Column types of the practices table (coverage_level is also used by mulching_practices).
export type PracticeType = "mulching" | "organic_amendments" | "cover_crops";

export type CoverageLevel = "all" | "about_half" | "small_part";

export type FertilizerType = "urea" | "npk" | "other";

export type TillageTool = "hand_hoe" | "animal_plow" | "tractor";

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

// `details` is the only part that changes per practice type (each type has its
// own table); add ICoverCropsDetails and the others to these unions later.
export type IRawPracticeDetails = IRawMulchingDetails;
export type IPracticeDetails = IMulchingDetails;

// The practices row plus its details and the signed photo urls.
export interface IRawPractice extends Omit<IRawPracticeSummary, "created_at"> {
  details: IRawPracticeDetails;
  photoList: string[];
}

export interface IPractice extends Omit<IPracticeSummary, "createdAt"> {
  details: IPracticeDetails;
  photoList: string[];
}
