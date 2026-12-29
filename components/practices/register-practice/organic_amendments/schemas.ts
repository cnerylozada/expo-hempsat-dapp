import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import { COVERAGE_LEVELS, FERTILIZER_TYPES } from "@/components/shared/models";
import {
  BASELINE_EVENTS,
  type BaselineEvent,
  BURN_MATERIALS,
  MATERIAL_SOURCES,
  tillageTimes,
} from "@/components/practices/register-practice/mulching/models";
import { CROPS, type Crop } from "@/server/models/farms";
import {
  type CoverageLevel,
  type FertilizerType,
} from "@/server/models/practices";
import type {
  BurnMaterial,
  MaterialSource,
} from "@/server/models/practices_type/mulching";
import type {
  AmendmentType,
  ManureAnimal,
  Moisture,
} from "@/server/models/practices_type/organic_amendments";
import { z } from "zod";
import {
  AMENDMENT_TYPES,
  MANURE_ANIMALS,
  MAX_AMENDMENT_PHOTOS,
  MOISTURES,
} from "./models";

export const registerOrganicAmendmentsSchema = z
  .object({
    crop: z.enum(Object.keys(CROPS) as [Crop, ...Crop[]], {
      message: "Crop is required",
    }),
    plantedAt: z.date({ message: "Planting date is required" }).nullable(),
    startedAt: z.date({ message: "Date applied is required" }),
    amendmentType: z.enum(
      Object.keys(AMENDMENT_TYPES) as [AmendmentType, ...AmendmentType[]],
      { message: "Compost or manure is required" },
    ),
    amendmentOther: z.string().optional(),
    manureAnimalOther: z.string().optional(),
    manureAnimal: z
      .enum(Object.keys(MANURE_ANIMALS) as [ManureAnimal, ...ManureAnimal[]], {
        message: "Which animals is required",
      })
      .optional(),
    moisture: z.enum(Object.keys(MOISTURES) as [Moisture, ...Moisture[]], {
      message: "Wet or dry is required",
    }),
    source: z.enum(
      Object.keys(MATERIAL_SOURCES) as [MaterialSource, ...MaterialSource[]],
      { message: "Where it came from is required" },
    ),
    sourceDescription: z.string().optional(),
    amendmentAmountInKg: z
      .number({ message: "Amount is required" })
      .positive("Amount must be greater than 0"),
    coverage: z.enum(
      Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]],
      { message: "Coverage is required" },
    ),
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(
        MAX_AMENDMENT_PHOTOS,
        `At most ${MAX_AMENDMENT_PHOTOS} photos allowed`,
      ),
    baselineEvents: z
      .array(
        z.enum(
          Object.keys(BASELINE_EVENTS) as [BaselineEvent, ...BaselineEvent[]],
        ),
      )
      .min(1, "Pick at least one option"),
    fertilizer: z
      .object({
        type: z.enum(
          Object.keys(FERTILIZER_TYPES) as [
            FertilizerType,
            ...FertilizerType[],
          ],
          { message: "Which fertilizer is required" },
        ),
        other: z.string().optional(),
        amountInKg: z
          .number({ message: "Amount is required" })
          .positive("Amount must be greater than 0"),
      })
      .refine((data) => data.type !== "other" || !!data.other?.trim(), {
        path: ["other"],
        message: "Say which product it was",
      })
      .optional(),
    tillage: z
      .object({
        times: z.literal(tillageTimes, {
          message: "How many times is required",
        }),
        area: z.enum(
          Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]],
          { message: "How much of the area is required" },
        ),
      })
      .optional(),
    burning: z
      .object({
        material: z.enum(
          Object.keys(BURN_MATERIALS) as [BurnMaterial, ...BurnMaterial[]],
          { message: "What you burned is required" },
        ),
        other: z.string().optional(),
        area: z.enum(
          Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]],
          { message: "How much of the area is required" },
        ),
      })
      .refine((data) => data.material !== "other" || !!data.other?.trim(), {
        path: ["other"],
        message: "Say what you burned",
      })
      .optional(),
  })
  .refine(
    (data) => data.amendmentType !== "other" || !!data.amendmentOther?.trim(),
    { path: ["amendmentOther"], message: "Say what it was" },
  )
  // Only manure has to say which animals it came from.
  .refine((data) => data.amendmentType !== "manure" || !!data.manureAnimal, {
    path: ["manureAnimal"],
    message: "Which animals is required",
  })
  .refine(
    (data) =>
      data.amendmentType !== "manure" ||
      data.manureAnimal !== "other" ||
      !!data.manureAnimalOther?.trim(),
    { path: ["manureAnimalOther"], message: "Say which animal it was" },
  )
  .refine(
    (data) => data.source !== "brought_in" || !!data.sourceDescription?.trim(),
    { path: ["sourceDescription"], message: "Say where it came from" },
  )
  // A ticked event needs its answers. The error goes on its first question.
  .refine((data) => !data.baselineEvents.includes("tillage") || data.tillage, {
    path: ["tillage", "times"],
    message: "How many times is required",
  })
  .refine(
    (data) => !data.baselineEvents.includes("fertilizer") || data.fertilizer,
    {
      path: ["fertilizer", "type"],
      message: "Which fertilizer is required",
    },
  )
  .refine((data) => !data.baselineEvents.includes("burning") || data.burning, {
    path: ["burning", "material"],
    message: "What you burned is required",
  });

export type RegisterOrganicAmendmentsInput = z.infer<
  typeof registerOrganicAmendmentsSchema
>;
