import type { RegisterCoverCropsInput } from "@/components/practices/register-practice/cover_crops/schemas";

export type CoverCropSpecies =
  | "common_beans"
  | "cowpea"
  | "pigeon_pea"
  | "lablab"
  | "velvet_bean"
  | "sunn_hemp"
  | "vetch"
  | "clover"
  | "other_legume"
  | "oats"
  | "rye"
  | "radish"
  | "millet"
  | "sorghum"
  | "mustard"
  | "buckwheat"
  | "other";

export type SowingPattern = "alone" | "with_main_crop";

export type CreateCoverCropsInput = Omit<
  RegisterCoverCropsInput,
  "baselineEvents"
>;
