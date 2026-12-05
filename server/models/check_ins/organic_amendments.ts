import type { RegisterOrganicAmendmentsCheckInInput } from "@/components/check-ins/organic_amendments/schemas";

// appliedAmendment, events and cropPlanted only decide what the form shows,
// they are not sent.
export type CreateOrganicAmendmentsCheckInInput = Omit<
  RegisterOrganicAmendmentsCheckInInput,
  "appliedAmendment" | "events" | "cropPlanted"
>;
