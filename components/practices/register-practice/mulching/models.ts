import type {
  MaterialSource,
  MaterialState,
  MulchMaterial,
} from "@/server/models/practices_type/mulching";
import type {
  CoverageLevel,
  FertilizerType,
  TillageTool,
} from "@/server/models/practices";

export const MULCH_MATERIALS: Record<MulchMaterial, string> = {
  crop_residue: "Crop residue",
  straw_or_hay: "Straw or hay",
  leaves_and_cuttings: "Leaves & cuttings",
  other: "Other",
};

export const MATERIAL_STATES: Record<MaterialState, string> = {
  fresh_green: "Fresh / green",
  dry: "Dry",
};

export const MATERIAL_SOURCES: Record<MaterialSource, string> = {
  this_farm: "This farm",
  brought_in: "Brought in",
};

export const COVERAGE_LEVELS: Record<CoverageLevel, string> = {
  all: "All of it",
  about_half: "About half",
  small_part: "A small part",
};

export const BASELINE_EVENTS = {
  tillage: "Plowed or hoed",
  fertilizer: "Chemical fertilizer",
  burning: "Burned something",
  compostOrManure: "Compost or manure",
  none: "None of these",
} as const;
export type BaselineEvent = keyof typeof BASELINE_EVENTS;

export const TILLAGE_TIMES = {
  1: "1",
  2: "2",
  3: "3 or more",
} as const;
export type TillageTimes = keyof typeof TILLAGE_TIMES;

export const TILLAGE_TOOLS: Record<TillageTool, string> = {
  hand_hoe: "Hand hoe",
  animal_plow: "Animal plow",
  tractor: "Tractor",
};

export const FERTILIZER_TYPES: Record<FertilizerType, string> = {
  urea: "Urea",
  npk: "NPK",
  other: "Other",
};

export const MAX_MULCH_PHOTOS = 4;

export const materialOptions = (
  Object.keys(MULCH_MATERIALS) as MulchMaterial[]
).map((value) => ({ value, label: MULCH_MATERIALS[value] }));

export const materialStateOptions = (
  Object.keys(MATERIAL_STATES) as MaterialState[]
).map((value) => ({ value, label: MATERIAL_STATES[value] }));

export const materialSourceOptions = (
  Object.keys(MATERIAL_SOURCES) as MaterialSource[]
).map((value) => ({ value, label: MATERIAL_SOURCES[value] }));

export const coverageOptions = (
  Object.keys(COVERAGE_LEVELS) as CoverageLevel[]
).map((value) => ({ value, label: COVERAGE_LEVELS[value] }));

export const tillageTimes = Object.keys(TILLAGE_TIMES).map(Number) as [
  TillageTimes,
  ...TillageTimes[],
];

export const tillageTimesOptions = tillageTimes.map((value) => ({
  value,
  label: TILLAGE_TIMES[value],
}));

export const tillageToolOptions = (
  Object.keys(TILLAGE_TOOLS) as TillageTool[]
).map((value) => ({ value, label: TILLAGE_TOOLS[value] }));

export const fertilizerTypeOptions = (
  Object.keys(FERTILIZER_TYPES) as FertilizerType[]
).map((value) => ({ value, label: FERTILIZER_TYPES[value] }));
