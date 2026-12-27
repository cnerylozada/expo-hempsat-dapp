import type { EndReason } from "@/components/practices/closure/models";
import type { ClosureInput } from "@/components/practices/closure/schemas";
import type { TillageTimes } from "@/components/shared/models";
import type { TillagePractice } from "@/server/models/farms";
import type { CoverageLevel, FertilizerType } from "@/server/models/practices";
import type { BurnMaterial } from "@/server/models/practices_type/mulching";

// harvested and events only decide what the form shows, they are not sent.
export type CreateClosureInput = Omit<ClosureInput, "harvested" | "events">;

// A closure is saved as the practice's last check-in, with its
// practice_closures row inside. A group that didn't happen is all null.
export interface IRawClosure {
  id: string;
  practice_id: string;
  checked_at: string;
  tillage_at: string | null;
  tillage_times: TillageTimes | null;
  tillage_area: CoverageLevel | null;
  tillage_practice: TillagePractice;
  fertilizer_at: string | null;
  fertilizer_type: FertilizerType | null;
  fertilizer_other: string | null;
  fertilizer_amount_in_kg: number | null;
  burn_at: string | null;
  burn_material: BurnMaterial | null;
  burn_material_other: string | null;
  burn_area: CoverageLevel | null;
  practice_closures: {
    id: string;
    practice_id: string;
    end_reason: EndReason;
    harvest_at: string | null;
    harvest_amount_in_kg: number | null;
  }[];
  photoList: string[];
}

export interface IClosure {
  id: string;
  practiceId: string;
  checkedAt: Date;
  tillageAt: Date | null;
  tillageTimes: TillageTimes | null;
  tillageArea: CoverageLevel | null;
  tillagePractice: TillagePractice;
  fertilizerAt: Date | null;
  fertilizerType: FertilizerType | null;
  fertilizerOther: string | null;
  fertilizerAmountInKg: number | null;
  burnAt: Date | null;
  burnMaterial: BurnMaterial | null;
  burnMaterialOther: string | null;
  burnArea: CoverageLevel | null;
  practiceClosures: {
    id: string;
    practiceId: string;
    endReason: EndReason;
    harvestAt: Date | null;
    harvestAmountInKg: number | null;
  }[];
  photoList: string[];
}
