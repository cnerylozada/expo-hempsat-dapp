import { RegisterMulchingCheckInForm } from "@/components/check-ins/mulching/RegisterMulchingCheckInForm";
import { RegisterOrganicAmendmentsCheckInForm } from "@/components/check-ins/organic_amendments/RegisterOrganicAmendmentsCheckInForm";
import { ScreenLayout } from "@/components/ScreenLayout";
import type { PracticeType } from "@/server/models/practices";
import { useLocalSearchParams } from "expo-router";

// The check-in form of the practice's type. areaId, practiceId and type come
// from the route.
export default function RegisterCheckIns() {
  const { farmId, areaId, practiceId, type } = useLocalSearchParams<{
    farmId: string;
    areaId: string;
    practiceId: string;
    type: PracticeType;
  }>();

  return (
    <ScreenLayout>
      {type === "mulching" && (
        <RegisterMulchingCheckInForm
          farmId={farmId}
          areaId={areaId}
          practiceId={practiceId}
        />
      )}
      {type === "organic_amendments" && (
        <RegisterOrganicAmendmentsCheckInForm
          farmId={farmId}
          areaId={areaId}
          practiceId={practiceId}
        />
      )}
    </ScreenLayout>
  );
}
