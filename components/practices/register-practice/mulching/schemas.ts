import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import {
  CROPS,
  type AmountUnit,
  type CoverageLevel,
  type Crop,
  type MaterialSource,
  type MaterialState,
  type MulchMaterial,
  type TillageTool,
} from "@/server/models";
import { z } from "zod";
import {
  AMOUNT_UNITS,
  COVERAGE_LEVELS,
  MATERIAL_SOURCES,
  MATERIAL_STATES,
  MAX_MULCH_PHOTOS,
  MULCH_MATERIALS,
  TILLAGE_TIMES,
  type TillageTimes,
  TILLAGE_TOOLS,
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
    materialOther: z.string(),
    materialState: z.enum(
      Object.keys(MATERIAL_STATES) as [MaterialState, ...MaterialState[]],
      { message: "Fresh or dry is required" },
    ),
    source: z.enum(
      Object.keys(MATERIAL_SOURCES) as [MaterialSource, ...MaterialSource[]],
      { message: "Where it came from is required" },
    ),
    sourceDescription: z.string(),
    amount: z
      .number({ message: "Amount is required" })
      .positive("Amount must be greater than 0"),
    unit: z.enum(Object.keys(AMOUNT_UNITS) as [AmountUnit, ...AmountUnit[]], {
      message: "Unit is required",
    }),
    coverage: z.enum(
      Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]],
      { message: "Coverage is required" },
    ),
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(MAX_MULCH_PHOTOS, `At most ${MAX_MULCH_PHOTOS} photos allowed`),
    // Asked only when "Plowed or hoed" is open; the checkbox itself is not data.
    tillageTimes: z
      .enum(Object.keys(TILLAGE_TIMES) as [TillageTimes, ...TillageTimes[]])
      .optional(),
    tillageTool: z
      .enum(Object.keys(TILLAGE_TOOLS) as [TillageTool, ...TillageTool[]])
      .optional(),
    tillageArea: z
      .enum(Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]])
      .optional(),
  })
  // Only "other" has to say what the material was.
  .refine((data) => data.material !== "other" || !!data.materialOther.trim(), {
    path: ["materialOther"],
    message: "Say what the material was",
  })
  // Only "brought in" has to say where the material came from.
  .refine(
    (data) => data.source !== "brought_in" || !!data.sourceDescription.trim(),
    {
      path: ["sourceDescription"],
      message: "Say where it came from",
    },
  )
  // Once tillage is filled in, all three answers are needed.
  .superRefine((data, ctx) => {
    const answers = [
      ["tillageTimes", "How many times is required"],
      ["tillageTool", "What you used is required"],
      ["tillageArea", "How much of the area is required"],
    ] as const;
    if (!answers.some(([field]) => data[field])) return;
    for (const [field, message] of answers) {
      if (!data[field])
        ctx.addIssue({ code: "custom", path: [field], message });
    }
  })
  // A text that no longer applies is sent empty, whatever was typed before.
  .transform((data) => ({
    ...data,
    materialOther: data.material === "other" ? data.materialOther : "",
    sourceDescription:
      data.source === "brought_in" ? data.sourceDescription : "",
  }));

export type RegisterPracticeInput = z.infer<typeof registerPracticeSchema>;
