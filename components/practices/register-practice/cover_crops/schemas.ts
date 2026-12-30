import { areaPhotoSchema } from "@/components/areas/register-area/schemas";
import { registerOrganicAmendmentsSchema } from "@/components/practices/register-practice/organic_amendments/schemas";
import type {
  CoverCropSpecies,
  SowingPattern,
} from "@/server/models/practices_type/cover_crops";
import { z } from "zod";
import {
  COVER_CROP_SPECIES,
  hasOtherSpecies,
  MAX_COVER_CROP_PHOTOS,
  SOWING_PATTERNS,
} from "./models";

const {
  crop,
  plantedAt,
  coverage,
  baselineEvents,
  tillage,
  fertilizer,
  burning,
} = registerOrganicAmendmentsSchema.shape;

export const registerCoverCropsSchema = z
  .object({
    crop,
    plantedAt,
    startedAt: z.date({ message: "Date sown is required" }),
    species: z
      .array(
        z.enum(
          Object.keys(COVER_CROP_SPECIES) as [
            CoverCropSpecies,
            ...CoverCropSpecies[],
          ],
        ),
      )
      .min(1, "Pick at least one plant"),
    speciesOther: z.string().optional(),
    sowingPattern: z.enum(
      Object.keys(SOWING_PATTERNS) as [SowingPattern, ...SowingPattern[]],
      { message: "How you sowed it is required" },
    ),
    coverage,
    photoList: z
      .array(areaPhotoSchema)
      .min(1, "At least 1 photo is required")
      .max(
        MAX_COVER_CROP_PHOTOS,
        `At most ${MAX_COVER_CROP_PHOTOS} photos allowed`,
      ),
    baselineEvents,
    tillage,
    fertilizer,
    burning,
  })
  .refine(
    (data) => !hasOtherSpecies(data.species) || !!data.speciesOther?.trim(),
    { path: ["speciesOther"], message: "Say what it was" },
  )
  .refine((data) => data.sowingPattern !== "with_main_crop" || data.plantedAt, {
    path: ["sowingPattern"],
    message: "Your main crop isn't planted yet. Pick “On its own”.",
  })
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

export type RegisterCoverCropsInput = z.infer<typeof registerCoverCropsSchema>;
