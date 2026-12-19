import { registerFarmSchema } from "@/components/farms/register-farm/schemas";
import { LatLng } from "react-native-maps";
import type { z } from "zod";

export interface IRawUser {
  id: string;
  inquiry_id: string | null;
  first_name: string | null;
  last_name: string | null;
  national_id: string | null;
  avatar_url: string | null;
}

export interface IUser {
  id: string;
  inquiryId: string | null;
  firstName: string | null;
  lastName: string | null;
  nationalId: string | null;
  avatarUrl: string | null;
}

export type CreateFarmInput = z.infer<typeof registerFarmSchema>;

export interface IRawFarm {
  name: string;
  country: string;
  id: string;
  parcel_id: string;
  address: string;
  boundaries: LatLng[];
  created_at: string;
}

export interface IFarm extends Omit<IRawFarm, "created_at" | "parcel_id"> {
  createdAt: Date;
  parcelId: string;
}

export interface IForecast {
  date: Date;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  humidity: number;
}

export type TillagePractice =
  "conventional" | "reduced" | "no_till" | "native_fallow";

export const CROPS = {
  hemp: "Hemp",
  maize: "Maize",
  beans: "Beans",
  potato: "Potato",
  quinoa: "Quinoa",
  coffee: "Coffee",
  cacao: "Cacao",
  fallow: "Fallow",
} as const;
export type Crop = keyof typeof CROPS;
