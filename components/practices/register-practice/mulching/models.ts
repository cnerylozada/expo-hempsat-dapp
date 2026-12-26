import {
  tillageTimesOptions as allTillageTimesOptions,
  type TillageTimes,
} from "@/components/shared/models";
import type {
  BurnMaterial,
  MaterialSource,
  MaterialState,
  MulchMaterial,
} from "@/server/models/practices_type/mulching";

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

export const BURN_MATERIALS: Record<BurnMaterial, string> = {
  crop_residue: "Crop residue",
  weeds_or_brush: "Weeds or brush",
  other: "Other",
};

export const BASELINE_EVENTS = {
  tillage: "Plowed or hoed",
  fertilizer: "Chemical fertilizer",
  burning: "Burned something",
  none: "None of these",
} as const;
export type BaselineEvent = keyof typeof BASELINE_EVENTS;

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

export const burnMaterialOptions = (
  Object.keys(BURN_MATERIALS) as BurnMaterial[]
).map((value) => ({ value, label: BURN_MATERIALS[value] }));

// A mulch's "plowed or hoed" event means at least once: "None" is not here.
export const tillageTimesOptions = allTillageTimesOptions.filter(
  (option) => option.value > 0,
);

export const tillageTimes = tillageTimesOptions.map(
  (option) => option.value,
) as [TillageTimes, ...TillageTimes[]];
