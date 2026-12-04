import type { registerAreaSchema } from "@/components/areas/register-area/schemas";
import type { TillagePractice } from "@/server/models/farms";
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

export interface IRawAreaDetail extends Pick<
  CreateAreaInput,
  "name" | "description" | "boundaries" | "crop"
> {
  id: string;
  created_at: string;
  tillage_practice: TillagePractice;
  months_under_practice: number;
  photoList: string[];
}

export interface IAreaDetail extends Omit<
  IRawAreaDetail,
  "created_at" | "tillage_practice" | "months_under_practice"
> {
  createdAt: Date;
  tillagePractice: TillagePractice;
  monthsUnderPractice: number;
}
