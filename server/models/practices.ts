import type { ClousureInput } from "@/components/practices/clousure/schemas";
import type { Crop, TillagePractice } from "@/server/models/farms";

// Column types of the practices table (coverage_level is also used by mulching_practices).
export type PracticeType = "mulching" | "organic_amendments" | "cover_crops";

export type CoverageLevel = "all" | "about_half" | "small_part";

export type FertilizerType = "urea" | "npk" | "other";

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

// The practices row plus its details and the signed photo urls. `details` is
// the only part that changes per practice type (each type has its own table),
// so each type passes its own: IRawPractice<IRawMulchingDetails>.
export interface IRawPractice<TDetails> extends Omit<
  IRawPracticeSummary,
  "created_at"
> {
  details: TDetails;
  photoList: string[];
}

export interface IPractice<TDetails> extends Omit<
  IPracticeSummary,
  "createdAt"
> {
  details: TDetails;
  photoList: string[];
}

// harvested and events only decide what the form shows, they are not sent.
export type CreateClousureInput = Omit<ClousureInput, "harvested" | "events">;
