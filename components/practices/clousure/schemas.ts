import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import {
  dayOf,
  eventsSchema,
  fertilizerSchema,
  tillageSchema,
} from "@/components/check-ins/schemas";
import { z } from "zod";
import { END_REASONS, MAX_CLOUSURE_PHOTOS, type EndReason } from "./models";

// Step 1. The keys are the ones the backend takes (finishedAt, endReason,
// harvestAt, harvestAmountInKg); harvested only decides if the harvest is sent.
// Step 2 adds what happened since the last check-in (events only decides which
// groups show, it is not sent) and the photos. Step 3 adds nothing to the data.
export const clousureSchema = z
  .object({
    finishedAt: z.date({ message: "Date is required" }),
    endReason: z.enum(Object.keys(END_REASONS) as [EndReason, ...EndReason[]], {
      message: "Say why it ended",
    }),
    harvested: z.boolean({ message: "Say if you harvested this crop" }),
    harvestAt: z.date().optional(),
    harvestAmountInKg: z
      .number()
      .positive("Amount must be greater than 0")
      .optional(),
    events: eventsSchema,
    tillage: tillageSchema.optional(),
    fertilizer: fertilizerSchema.optional(),
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(
        MAX_CLOUSURE_PHOTOS,
        `At most ${MAX_CLOUSURE_PHOTOS} photos allowed`,
      ),
  })
  .superRefine((data, ctx) => {
    // Days are compared, not timestamps: the pickers set the time of day.
    if (dayOf(data.finishedAt) > dayOf(new Date()))
      ctx.addIssue({
        code: "custom",
        path: ["finishedAt"],
        message: "The end date can't be in the future",
      });

    // Nothing can have happened after the end date.
    const happenedAt: [string[], Date | undefined][] = [
      [["tillage", "at"], data.tillage?.at],
      [["fertilizer", "at"], data.fertilizer?.at],
    ];
    for (const [path, date] of happenedAt) {
      if (date && dayOf(date) > dayOf(data.finishedAt))
        ctx.addIssue({
          code: "custom",
          path,
          message: "This can't be after the end date",
        });
    }

    if (!data.harvested) return;

    if (!data.harvestAt)
      ctx.addIssue({
        code: "custom",
        path: ["harvestAt"],
        message: "Date is required",
      });
    else if (dayOf(data.harvestAt) > dayOf(data.finishedAt))
      ctx.addIssue({
        code: "custom",
        path: ["harvestAt"],
        message: "The harvest can't be after the end date",
      });

    if (data.harvestAmountInKg === undefined)
      ctx.addIssue({
        code: "custom",
        path: ["harvestAmountInKg"],
        message: "Amount is required",
      });
  });

export type ClousureInput = z.infer<typeof clousureSchema>;
