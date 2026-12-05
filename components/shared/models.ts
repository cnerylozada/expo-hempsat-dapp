import type { TillagePractice } from "@/server/models/farms";
import type {
  CoverageLevel,
  FertilizerType,
  PracticeType,
} from "@/server/models/practices";

export const TILLAGE_PRACTICES: Record<
  TillagePractice,
  { label: string; hint: string }
> = {
  conventional: {
    label: "Conventional tillage",
    hint: "Regular soil disturbance",
  },
  reduced: {
    label: "Reduced tillage",
    hint: "Some disturbance, less frequent",
  },
  no_till: { label: "No-till", hint: "Already practicing minimal disturbance" },
  native_fallow: { label: "Native / fallow", hint: "Never cultivated" },
};

// Each practice has its own colour, wherever it is shown. Hex on purpose: it
// goes into inline `style` and cannot be a theme token. The hues sit about a
// third of the wheel apart (yellow, violet, teal) so no two get confused; keep
// a new one away from red, which reads as an error.
export const PRACTICE_COLORS: Record<PracticeType, string> = {
  mulching: "#F2D27A",
  organic_amendments: "#B49CF2",
  cover_crops: "#8FD9C4",
};

// How much of an area something touched: shared by a mulch's coverage and by
// how much of an area is plowed or hoed.
export const COVERAGE_LEVELS: Record<CoverageLevel, string> = {
  all: "All of it",
  about_half: "About half",
  small_part: "A small part",
};

export const coverageOptions = (
  Object.keys(COVERAGE_LEVELS) as CoverageLevel[]
).map((value) => ({ value, label: COVERAGE_LEVELS[value] }));

// Times a year the soil is plowed or hoed. 0 means not at all.
export const TILLAGE_TIMES = {
  0: "None",
  1: "1",
  2: "2",
  3: "3 or more",
} as const;
export type TillageTimes = keyof typeof TILLAGE_TIMES;

export const tillageTimesOptions = (
  Object.keys(TILLAGE_TIMES).map(Number) as TillageTimes[]
).map((value) => ({ value, label: TILLAGE_TIMES[value] }));

// A yes/no question stored as a boolean. AppChipGroup takes strings, so these
// map the boolean to "yes" / "no" and back.
export const yesNoOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];
export const toYesNo = (value: boolean | undefined) =>
  value === undefined ? undefined : value ? "yes" : "no";
export const fromYesNo = (answer: string) => answer === "yes";

export const FERTILIZER_TYPES: Record<FertilizerType, string> = {
  urea: "Urea",
  npk: "NPK",
  other: "Other",
};

export const fertilizerTypeOptions = (
  Object.keys(FERTILIZER_TYPES) as FertilizerType[]
).map((value) => ({ value, label: FERTILIZER_TYPES[value] }));
