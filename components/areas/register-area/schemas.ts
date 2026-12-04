import {
  COVERAGE_LEVELS,
  FERTILIZER_TYPES,
  tillageTimesOptions,
} from "@/components/shared/models";
import { photoShape } from "@/components/shared/schemas";
import { CROPS, type Crop } from "@/server/models/farms";
import type { CoverageLevel, FertilizerType } from "@/server/models/practices";
import { z } from "zod";
import {
  MAX_AREA_PHOTOS,
  RESIDUE_MANAGEMENT,
  type ResidueManagement,
} from "./models";

export const areaPhotoSchema = photoShape.refine(
  (_) =>
    Math.min(_.width, _.height) >= 600 && Math.max(_.width, _.height) >= 900,
  { message: "Too small (min 600×900px)" },
);

export const registerAreaSchema = z
  .object({
    name: z
      .string({ message: "Area name is required" })
      .min(10, "Area name must be at least 10 characters"),
    description: z
      .string({ message: "Description is required" })
      .min(30, "Description must be at least 30 characters"),
    crop: z.enum(Object.keys(CROPS) as [Crop, ...Crop[]], {
      message: "Crop is required",
    }),
    tillageTimes: z.literal(
      tillageTimesOptions.map((option) => option.value),
      { message: "Say how many times you plow or hoe" },
    ),
    // Only asked when the soil is worked at all (tillageTimes above 0).
    tillageArea: z
      .enum(Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]])
      .optional(),
    residueManagement: z.enum(
      Object.keys(RESIDUE_MANAGEMENT) as [
        ResidueManagement,
        ...ResidueManagement[],
      ],
      { message: "Say what you usually do with crop leftovers" },
    ),
    addedAmendments: z.boolean({
      message: "Say whether you added compost or manure",
    }),
    grewCoverCrops: z.boolean({
      message: "Say whether you grew cover crops or beans",
    }),
    usedFertilizer: z.boolean({
      message: "Say whether you used chemical fertilizer",
    }),
    // Only asked when usedFertilizer is true.
    fertilizerType: z
      .enum(
        Object.keys(FERTILIZER_TYPES) as [FertilizerType, ...FertilizerType[]],
      )
      .optional(),
    // Only when the type is "other": the name of the product.
    fertilizerOther: z.string().optional(),
    fertilizerYearlyAmountInKg: z.number().optional(),
    irrigated: z.boolean({ message: "Say whether you water this area" }),
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(MAX_AREA_PHOTOS, `At most ${MAX_AREA_PHOTOS} photos allowed`),
    yearsUnderPractice: z
      .int({ message: "Years under practice must be a whole number" })
      .min(0, "Years under practice can't be negative"),
    monthsUnderPractice: z
      .int({ message: "Months under practice must be a whole number" })
      .min(0, "Months under practice can't be negative")
      .max(11, "Months under practice must be 11 or less"),
    boundaries: z
      .array(
        z.object({
          latitude: z.number().min(-90).max(90),
          longitude: z.number().min(-180).max(180),
        }),
        { message: "Area boundary is required" },
      )
      .min(3),
  })
  // `when` makes it run even while other fields are still empty. Without it
  // zod skips this rule until the whole form is valid, so "Next" on step 2
  // would pass with the area missing.
  .refine((data) => data.tillageTimes === 0 || !!data.tillageArea, {
    path: ["tillageArea"],
    message: "Say how much of the area",
    when: () => true,
  })
  // Same `when` as above: the fertilizer answers are mandatory after "Yes".
  .refine((data) => !data.usedFertilizer || !!data.fertilizerType, {
    path: ["fertilizerType"],
    message: "Say which fertilizer you used most",
    when: () => true,
  })
  .refine(
    (data) =>
      !data.usedFertilizer ||
      data.fertilizerType !== "other" ||
      !!data.fertilizerOther?.trim(),
    {
      path: ["fertilizerOther"],
      message: "Say which product it was",
      when: () => true,
    },
  )
  .refine(
    (data) =>
      !data.usedFertilizer ||
      (data.fertilizerYearlyAmountInKg !== undefined &&
        data.fertilizerYearlyAmountInKg > 0),
    {
      path: ["fertilizerYearlyAmountInKg"],
      message: "Say how many kg in a normal year (more than 0)",
      when: () => true,
    },
  );
