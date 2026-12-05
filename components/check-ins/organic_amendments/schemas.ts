import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import {
  dayOf,
  eventsSchema,
  fertilizerSchema,
  tillageSchema,
} from "@/components/check-ins/schemas";
import { MATERIAL_SOURCES } from "@/components/practices/register-practice/mulching/models";
import {
  AMENDMENT_TYPES,
  MANURE_ANIMALS,
  MAX_AMENDMENT_PHOTOS,
  MOISTURES,
} from "@/components/practices/register-practice/organic_amendments/models";
import { COVERAGE_LEVELS } from "@/components/shared/models";
import type { CoverageLevel } from "@/server/models/practices";
import type { MaterialSource } from "@/server/models/practices_type/mulching";
import type {
  AmendmentType,
  ManureAnimal,
  Moisture,
} from "@/server/models/practices_type/organic_amendments";
import { z } from "zod";

// Required only when appliedAmendment is true.
const APPLIED_REQUIRED = {
  amendmentAddedAt: "Date is required",
  amendmentType: "Compost or manure is required",
  moisture: "Wet or dry is required",
  source: "Where it came from is required",
  amendmentAmountInKg: "Amount is required",
  coverage: "Coverage is required",
} as const;

// Steps 1 and 2. The review adds nothing to the data. The keys are the ones the
// backend takes; appliedAmendment and events only decide what the form shows.
export const registerOrganicAmendmentsCheckInSchema = z
  .object({
    checkedAt: z.date({ message: "Date is required" }),
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(
        MAX_AMENDMENT_PHOTOS,
        `At most ${MAX_AMENDMENT_PHOTOS} photos allowed`,
      ),
    appliedAmendment: z.boolean({
      message: "Say if you applied more compost or manure",
    }),
    // What was applied, only when appliedAmendment is true.
    amendmentAddedAt: z.date().optional(),
    amendmentType: z
      .enum(Object.keys(AMENDMENT_TYPES) as [AmendmentType, ...AmendmentType[]])
      .optional(),
    amendmentOther: z.string().optional(),
    manureAnimal: z
      .enum(Object.keys(MANURE_ANIMALS) as [ManureAnimal, ...ManureAnimal[]])
      .optional(),
    manureAnimalOther: z.string().optional(),
    moisture: z
      .enum(Object.keys(MOISTURES) as [Moisture, ...Moisture[]])
      .optional(),
    source: z
      .enum(
        Object.keys(MATERIAL_SOURCES) as [MaterialSource, ...MaterialSource[]],
      )
      .optional(),
    sourceDescription: z.string().optional(),
    amendmentAmountInKg: z
      .number()
      .positive("Amount must be greater than 0")
      .optional(),
    coverage: z
      .enum(Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]])
      .optional(),
    events: eventsSchema,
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
      [
        ["amendmentAddedAt"],
        data.appliedAmendment ? data.amendmentAddedAt : undefined,
      ],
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

    if (!data.appliedAmendment) return;

    for (const [key, message] of Object.entries(APPLIED_REQUIRED)) {
      if (data[key as keyof typeof APPLIED_REQUIRED] === undefined)
        ctx.addIssue({ code: "custom", path: [key], message });
    }
    // Only "other" has to say what it was.
    if (data.amendmentType === "other" && !data.amendmentOther?.trim())
      ctx.addIssue({
        code: "custom",
        path: ["amendmentOther"],
        message: "Say what it was",
      });
    // Only manure has to say which animals it came from.
    if (data.amendmentType === "manure") {
      if (!data.manureAnimal)
        ctx.addIssue({
          code: "custom",
          path: ["manureAnimal"],
          message: "Which animals is required",
        });
      else if (data.manureAnimal === "other" && !data.manureAnimalOther?.trim())
        ctx.addIssue({
          code: "custom",
          path: ["manureAnimalOther"],
          message: "Say which animal it was",
        });
    }
    // Only "brought in" has to say where it came from.
    if (data.source === "brought_in" && !data.sourceDescription?.trim())
      ctx.addIssue({
        code: "custom",
        path: ["sourceDescription"],
        message: "Say where it came from",
      });
  });

export type RegisterOrganicAmendmentsCheckInInput = z.infer<
  typeof registerOrganicAmendmentsCheckInSchema
>;
