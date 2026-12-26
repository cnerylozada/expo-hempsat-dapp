import {
  BASELINE_EVENTS,
  type BaselineEvent,
  BURN_MATERIALS,
  tillageTimes,
} from "@/components/practices/register-practice/mulching/models";
import { COVERAGE_LEVELS, FERTILIZER_TYPES } from "@/components/shared/models";
import type { CoverageLevel, FertilizerType } from "@/server/models/practices";
import type { BurnMaterial } from "@/server/models/practices_type/mulching";
import { z } from "zod";

// What every practice's check-in shares.

// The start of the day, to compare days instead of timestamps.
export const dayOf = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const whenSchema = z.date({ message: "Date is required" });

// "Since last check-in": what happened. Only decides which groups the form
// shows, it is not sent.
export const eventsSchema = z
  .array(
    z.enum(Object.keys(BASELINE_EVENTS) as [BaselineEvent, ...BaselineEvent[]]),
  )
  .min(1, "Pick at least one option");

// Each event has a "When?".
export const tillageSchema = z.object({
  at: whenSchema,
  times: z.literal(tillageTimes, { message: "How many times is required" }),
  area: z.enum(
    Object.keys(COVERAGE_LEVELS) as [CoverageLevel, ...CoverageLevel[]],
    { message: "How much of the area is required" },
  ),
});

export const fertilizerSchema = z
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

export const burningSchema = z
  .object({
    at: whenSchema,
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
  });
