import { Crop, CROPS } from "@/server/models/farms";

export const cropOptions = (Object.keys(CROPS) as Crop[]).map((crop) => ({
  value: crop,
  label: CROPS[crop],
}));

export const MAX_AREA_PHOTOS = 3;

// What the farmer usually does with crop leftovers after the harvest.
export const RESIDUE_MANAGEMENT = {
  burned: "Burned them",
  removed: "Took them away",
  left_on_soil: "Left them on the soil",
  plowed_in: "Plowed them in",
} as const;
export type ResidueManagement = keyof typeof RESIDUE_MANAGEMENT;

export const residueManagementOptions = (
  Object.keys(RESIDUE_MANAGEMENT) as ResidueManagement[]
).map((value) => ({ value, label: RESIDUE_MANAGEMENT[value] }));
