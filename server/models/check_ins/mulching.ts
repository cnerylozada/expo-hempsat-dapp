import type { RegisterMulchingCheckInInput } from "@/components/check-ins/mulching/schemas";
import type { CoverageLevel } from "@/server/models/practices";

// addedMulch, events and cropPlanted only decide what the form shows, and "None left" is
// sent by leaving mulchRemaining out.
export type CreateMulchingCheckInInput = Omit<
  RegisterMulchingCheckInInput,
  "addedMulch" | "events" | "cropPlanted" | "mulchRemaining"
> & { mulchRemaining?: CoverageLevel };
