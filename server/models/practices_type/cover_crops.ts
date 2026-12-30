import type { CreateOrganicAmendmentsInput } from "@/server/models/practices_type/organic_amendments";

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

export type CreateCoverCropsInput = Pick<
  CreateOrganicAmendmentsInput,
  | "crop"
  | "plantedAt" // required when sowingPattern is "with_main_crop"
  | "startedAt"
  | "coverage"
  | "tillage"
  | "fertilizer"
  | "burning"
  | "photoList"
> & {
  species: CoverCropSpecies[];
  speciesOther?: string; // only when species has "other_legume" or "other"
  sowingPattern: SowingPattern;
};
