import type { ResidueManagement } from "@/components/areas/register-area/models";
import type { registerAreaSchema } from "@/components/areas/register-area/schemas";
import type { Crop, TillagePractice } from "@/server/models/farms";
import type { CoverageLevel, FertilizerType } from "@/server/models/practices";
import type { LatLng } from "react-native-maps";
import type { z } from "zod";

export interface IRawAreaSummary {
  id: string;
  name: string;
  description: string;
  boundaries: LatLng[];
  created_at: string;
}

export interface IAreaSummary extends Omit<IRawAreaSummary, "created_at"> {
  createdAt: Date;
}

export type CreateAreaInput = z.infer<typeof registerAreaSchema>;

// The area row, as both GET /areas/:farmId/:areaId and POST /areas/:farmId
// return it. Only the GET adds photoList.
export interface IRawDetailArea {
  id: string;
  farm_id: string;
  name: string;
  description: string;
  boundaries: LatLng[];
  crop: Crop;
  tillage_times: number;
  tillage_area: CoverageLevel | null;
  tillage_practice: TillagePractice;
  months_under_practice: number;
  irrigated: boolean;
  residue_management: ResidueManagement;
  fertilizer_type: FertilizerType | null;
  fertilizer_other: string | null;
  fertilizer_yearly_amount_in_kg: number | null;
  added_amendments: boolean;
  grew_cover_crops: boolean;
  created_at: string;
}

// Only the snake_case fields change; the single-word ones are the same.
export interface IDetailArea extends Pick<
  IRawDetailArea,
  "id" | "name" | "description" | "boundaries" | "crop" | "irrigated"
> {
  farmId: string;
  tillageTimes: number;
  tillageArea: CoverageLevel | null;
  tillagePractice: TillagePractice;
  monthsUnderPractice: number;
  residueManagement: ResidueManagement;
  fertilizerType: FertilizerType | null;
  fertilizerOther: string | null;
  fertilizerYearlyAmountInKg: number | null;
  addedAmendments: boolean;
  grewCoverCrops: boolean;
  createdAt: Date;
}
