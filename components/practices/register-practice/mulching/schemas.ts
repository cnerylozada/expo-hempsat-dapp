import { COVERAGE_LEVELS, FERTILIZER_TYPES } from "@/components/shared/models";
import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import { CROPS, type Crop } from "@/server/models/farms";
import {
  type CoverageLevel,
  type FertilizerType,
} from "@/server/models/practices";
import {
  type BurnMaterial,
  type MaterialSource,
  type MaterialState,
  type MulchMaterial,
} from "@/server/models/practices_type/mulching";
import { z } from "zod";
import {
  BASELINE_EVENTS,
  type BaselineEvent,
  BURN_MATERIALS,
  MATERIAL_SOURCES,
  MATERIAL_STATES,
  MAX_MULCH_PHOTOS,
  MULCH_MATERIALS,
  tillageTimes,
} from "./models";

export const registerPracticeSchema = z
  .object({
    crop: z.enum(Object.keys(CROPS) as [Crop, ...Crop[]], {
      message: "Crop is required",
    }),
    plantedAt: z.date({ message: "Planting date is required" }).nullable(),
    startedAt: z.date({ message: "Date applied is required" }),
    material: z.enum(
      Object.keys(MULCH_MATERIALS) as [MulchMaterial, ...MulchMaterial[]],
      { message: "Material is required" },
    ),
    materialOther: z.string().optional(),
    materialState: z.enum(
      Object.keys(MATERIAL_STATES) as [MaterialState, ...MaterialState[]],
      { message: "Fresh or dry is required" },
    ),
    source: z.enum(
      Object.keys(MATERIAL_SOURCES) as [MaterialSource, ...MaterialSource[]],
      { message: "Where it came from is required" },
    ),
    sourceDescription: z.string().optional(),
    mulchAmountInKg: z
      .number({ message: "Amount is required" })
      .positive("Amount must be greater than 0"),
    coverage: z.enum(
      Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]],
      { message: "Coverage is required" },
    ),
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(MAX_MULCH_PHOTOS, `At most ${MAX_MULCH_PHOTOS} photos allowed`),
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
      // Only "other" has to name the product.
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
      // Only "other" has to say what was burned.
      .refine((data) => data.material !== "other" || !!data.other?.trim(), {
        path: ["other"],
        message: "Say what you burned",
      })
      .optional(),
  })
  // Only "other" has to say what the material was.
  .refine((data) => data.material !== "other" || !!data.materialOther?.trim(), {
    path: ["materialOther"],
    message: "Say what the material was",
  })
  // Only "brought in" has to say where the material came from.
  .refine(
    (data) => data.source !== "brought_in" || !!data.sourceDescription?.trim(),
    {
      path: ["sourceDescription"],
      message: "Say where it came from",
    },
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

export type RegisterPracticeInput = z.infer<typeof registerPracticeSchema>;
