import type { RegisterOrganicAmendmentsInput } from "@/components/practices/register-practice/organic_amendments/schemas";

// Column types that only the organic_amendments_practices table uses.
export type AmendmentType = "compost" | "manure" | "other";

// Only asked when the amendment is manure.
export type ManureAnimal =
  "cattle" | "poultry" | "pigs" | "sheep_or_goats" | "other";

export type Moisture = "wet" | "dry";

// baselineEvents only decides which groups the form shows, it is not sent.
export type CreateOrganicAmendmentsInput = Omit<
  RegisterOrganicAmendmentsInput,
  "baselineEvents"
>;
