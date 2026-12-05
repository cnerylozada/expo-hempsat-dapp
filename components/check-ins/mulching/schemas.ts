import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import {
  BASELINE_EVENTS,
  type BaselineEvent,
  MATERIAL_SOURCES,
  MATERIAL_STATES,
  MAX_MULCH_PHOTOS,
  MULCH_MATERIALS,
  tillageTimes,
} from "@/components/practices/register-practice/mulching/models";
import { COVERAGE_LEVELS, FERTILIZER_TYPES } from "@/components/shared/models";
import type { CoverageLevel, FertilizerType } from "@/server/models/practices";
import type {
  MaterialSource,
  MaterialState,
  MulchMaterial,
} from "@/server/models/practices_type/mulching";
import { z } from "zod";

// The start of the day, to compare days instead of timestamps.
const dayOf = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const whenSchema = z.date({ message: "Date is required" });

const coverageEnum = z.enum(
  Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]],
  { message: "How much of the area is required" },
);

// Step 2: what happened since the last check-in. Each event has a "When?".
const tillageSchema = z.object({
  at: whenSchema,
  times: z.literal(tillageTimes, { message: "How many times is required" }),
  area: coverageEnum,
});

const fertilizerSchema = z
  .object({
    at: whenSchema,
    type: z.enum(
      Object.keys(FERTILIZER_TYPES) as [FertilizerType, ...FertilizerType[]],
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
  });

// Steps 1 and 2. The review adds nothing to the data. The keys are the ones the
// backend takes; addedMulch and events only decide what the form shows.
const ADDED_MULCH_REQUIRED = {
  mulchAddedAt: "Date is required",
  material: "Material is required",
  materialState: "Fresh or dry is required",
  source: "Where it came from is required",
  mulchAmountInKg: "Amount is required",
} as const;
export const registerMulchingCheckInSchema = z
  .object({
    checkedAt: z.date({ message: "Date is required" }),
    // "none" (None left) only exists in the form: leave mulchRemaining out of
    // the request.
    mulchRemaining: z.enum(
      [...(Object.keys(COVERAGE_LEVELS) as CoverageLevel[]), "none"],
      { message: "How much is still covered is required" },
    ),
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(MAX_MULCH_PHOTOS, `At most ${MAX_MULCH_PHOTOS} photos allowed`),
    addedMulch: z.boolean({ message: "Say if you added more mulch" }),
    // The mulch added, only when addedMulch is true.
    mulchAddedAt: z.date().optional(),
    material: z
      .enum(Object.keys(MULCH_MATERIALS) as [MulchMaterial, ...MulchMaterial[]])
      .optional(),
    materialOther: z.string().optional(),
    materialState: z
      .enum(Object.keys(MATERIAL_STATES) as [MaterialState, ...MaterialState[]])
      .optional(),
    source: z
      .enum(
        Object.keys(MATERIAL_SOURCES) as [MaterialSource, ...MaterialSource[]],
      )
      .optional(),
    sourceDescription: z.string().optional(),
    mulchAmountInKg: z
      .number()
      .positive("Amount must be greater than 0")
      .optional(),
    // Only decides which groups the form shows, it is not sent.
    events: z
      .array(
        z.enum(
          Object.keys(BASELINE_EVENTS) as [BaselineEvent, ...BaselineEvent[]],
        ),
      )
      .min(1, "Pick at least one option"),
    // cropPlanted only decides if plantedAt is asked, it is not sent.
    cropPlanted: z.boolean().optional(),
    plantedAt: z.date().optional(),
    tillage: tillageSchema.optional(),
    fertilizer: fertilizerSchema.optional(),
  })
  .superRefine((data, ctx) => {
    // Days are compared, not timestamps: the pickers set the time of day.
    if (dayOf(data.checkedAt) > dayOf(new Date()))
      ctx.addIssue({
        code: "custom",
        path: ["checkedAt"],
        message: "The check-in date can't be in the future",
      });

    // Nothing can have happened after the check-in date.
    const happenedAt: [(string | number)[], Date | undefined][] = [
      [["mulchAddedAt"], data.addedMulch ? data.mulchAddedAt : undefined],
      [["plantedAt"], data.cropPlanted ? data.plantedAt : undefined],
      [["tillage", "at"], data.tillage?.at],
      [["fertilizer", "at"], data.fertilizer?.at],
    ];
    for (const [path, date] of happenedAt) {
      if (date && dayOf(date) > dayOf(data.checkedAt))
        ctx.addIssue({
          code: "custom",
          path,
          message: "This can't be after the check-in date",
        });
    }

    if (data.cropPlanted && !data.plantedAt)
      ctx.addIssue({
        code: "custom",
        path: ["plantedAt"],
        message: "Date is required",
      });

    if (!data.addedMulch) return;

    for (const [key, message] of Object.entries(ADDED_MULCH_REQUIRED)) {
      if (data[key as keyof typeof ADDED_MULCH_REQUIRED] === undefined)
        ctx.addIssue({ code: "custom", path: [key], message });
    }
    // Only "other" has to say what the material was.
    if (data.material === "other" && !data.materialOther?.trim())
      ctx.addIssue({
        code: "custom",
        path: ["materialOther"],
        message: "Say what the material was",
      });
    // Only "brought in" has to say where the material came from.
    if (data.source === "brought_in" && !data.sourceDescription?.trim())
      ctx.addIssue({
        code: "custom",
        path: ["sourceDescription"],
        message: "Say where it came from",
      });
  });

export type RegisterMulchingCheckInInput = z.infer<
  typeof registerMulchingCheckInSchema
>;
