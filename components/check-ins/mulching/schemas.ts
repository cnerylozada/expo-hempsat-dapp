import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import {
  burningSchema,
  dayOf,
  eventsSchema,
  fertilizerSchema,
  tillageSchema,
} from "@/components/check-ins/schemas";
import {
  MATERIAL_SOURCES,
  MATERIAL_STATES,
  MAX_MULCH_PHOTOS,
  MULCH_MATERIALS,
} from "@/components/practices/register-practice/mulching/models";
import { COVERAGE_LEVELS } from "@/components/shared/models";
import type { CoverageLevel } from "@/server/models/practices";
import type {
  MaterialSource,
  MaterialState,
  MulchMaterial,
} from "@/server/models/practices_type/mulching";
import { z } from "zod";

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
    events: eventsSchema,
    cropPlanted: z.boolean().optional(),
    plantedAt: z.date().optional(),
    tillage: tillageSchema.optional(),
    fertilizer: fertilizerSchema.optional(),
    burning: burningSchema.optional(),
  })
  .superRefine((data, ctx) => {
    // Days are compared, not timestamps: the pickers set the time of day.
    if (dayOf(data.checkedAt) > dayOf(new Date()))
      ctx.addIssue({
        code: "custom",
        path: ["checkedAt"],
        message: "The check-in date can't be in the future",
      });

    const happenedAt: [(string | number)[], Date | undefined][] = [
      [["mulchAddedAt"], data.addedMulch ? data.mulchAddedAt : undefined],
      [["plantedAt"], data.cropPlanted ? data.plantedAt : undefined],
      [["tillage", "at"], data.tillage?.at],
      [["fertilizer", "at"], data.fertilizer?.at],
      [["burning", "at"], data.burning?.at],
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
    if (data.material === "other" && !data.materialOther?.trim())
      ctx.addIssue({
        code: "custom",
        path: ["materialOther"],
        message: "Say what the material was",
      });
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
