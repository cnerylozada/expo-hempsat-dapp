import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import {
  burningSchema,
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
    finishedAt: z.date({ message: "Say when it ended" }),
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
    burning: burningSchema.optional(),
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(
        MAX_CLOUSURE_PHOTOS,
        `At most ${MAX_CLOUSURE_PHOTOS} photos allowed`,
      ),
  })
  .refine((data) => !data.harvested || data.harvestAmountInKg !== undefined, {
    path: ["harvestAmountInKg"],
    message: "Amount is required",
  })
  // Nothing can have happened after the end date. Days are compared, not times.
  .refine(
    (data) =>
      !data.harvestAt || dayOf(data.harvestAt) <= dayOf(data.finishedAt),
    {
      path: ["harvestAt"],
      message: "Pick the day the practice ended, or an earlier day",
    },
  )
  .refine(
    (data) => !data.tillage || dayOf(data.tillage.at) <= dayOf(data.finishedAt),
    {
      path: ["tillage", "at"],
      message: "Pick the end date you chose in step 1, or an earlier day",
    },
  )
  .refine(
    (data) =>
      !data.fertilizer || dayOf(data.fertilizer.at) <= dayOf(data.finishedAt),
    {
      path: ["fertilizer", "at"],
      message: "Pick the end date you chose in step 1, or an earlier day",
    },
  )
  .refine(
    (data) => !data.burning || dayOf(data.burning.at) <= dayOf(data.finishedAt),
    {
      path: ["burning", "at"],
      message: "Pick the end date you chose in step 1, or an earlier day",
    },
  );

export type ClousureInput = z.infer<typeof clousureSchema>;
