import type {
  AmendmentType,
  ManureAnimal,
  Moisture,
} from "@/server/models/practices_type/organic_amendments";

export const AMENDMENT_TYPES: Record<AmendmentType, string> = {
  compost: "Compost",
  manure: "Animal manure",
  other: "Other",
};

export const MANURE_ANIMALS: Record<ManureAnimal, string> = {
  cattle: "Cattle",
  poultry: "Chickens or poultry",
  pigs: "Pigs",
  sheep_or_goats: "Sheep or goats",
  other: "Other",
};

export const MOISTURES: Record<Moisture, string> = {
  wet: "Wet / fresh",
  dry: "Dry",
};

export const MAX_AMENDMENT_PHOTOS = 10;

export const amendmentTypeOptions = (
  Object.keys(AMENDMENT_TYPES) as AmendmentType[]
).map((value) => ({ value, label: AMENDMENT_TYPES[value] }));

export const manureAnimalOptions = (
  Object.keys(MANURE_ANIMALS) as ManureAnimal[]
).map((value) => ({ value, label: MANURE_ANIMALS[value] }));

export const moistureOptions = (Object.keys(MOISTURES) as Moisture[]).map(
  (value) => ({ value, label: MOISTURES[value] }),
);
