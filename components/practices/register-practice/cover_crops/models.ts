import type {
  CoverCropSpecies,
  SowingPattern,
} from "@/server/models/practices_type/cover_crops";

const LEGUMES = {
  common_beans: "Beans",
  cowpea: "Cowpea",
  pigeon_pea: "Pigeon pea",
  lablab: "Lablab",
  velvet_bean: "Velvet bean",
  sunn_hemp: "Sunn hemp",
  vetch: "Vetch",
  clover: "Clover",
  other_legume: "Other bean or legume",
};

const GRASSES_AND_OTHERS = {
  oats: "Oats",
  rye: "Rye",
  radish: "Radish",
  millet: "Millet",
  sorghum: "Sorghum",
  mustard: "Mustard",
  buckwheat: "Buckwheat",
  other: "Other",
};

export const COVER_CROP_SPECIES: Record<CoverCropSpecies, string> = {
  ...LEGUMES,
  ...GRASSES_AND_OTHERS,
};

export const SPECIES_GROUPS = [
  {
    title: "Beans & legumes",
    speciesList: Object.keys(LEGUMES) as CoverCropSpecies[],
  },
  {
    title: "Grasses & others",
    speciesList: Object.keys(GRASSES_AND_OTHERS) as CoverCropSpecies[],
  },
];

export const hasOtherSpecies = (species: CoverCropSpecies[]) =>
  species.includes("other_legume") || species.includes("other");

export const SOWING_PATTERNS: Record<SowingPattern, string> = {
  alone: "On its own",
  with_main_crop: "With the main crop",
};

export const MAX_COVER_CROP_PHOTOS = 4;
