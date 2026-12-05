import { RegisterOrganicAmendmentsForm } from "@/components/practices/register-practice/organic_amendments/RegisterOrganicAmendmentsForm";
import { RegisterMulchingForm } from "@/components/practices/register-practice/mulching/RegisterMulchingForm";
import { ScreenLayout } from "@/components/ScreenLayout";
import type { PracticeType } from "@/server/models/practices";
import { useLocalSearchParams } from "expo-router";

// Step 2 of starting a practice: the form of the practice picked in
// register-summary. farmId, areaId and type come from the route.
export default function RegisterPractice() {
  const { farmId, areaId, type } = useLocalSearchParams<{
    farmId: string;
    areaId: string;
    type: PracticeType;
  }>();

  return (
    <ScreenLayout>
      {type === "mulching" && (
        <RegisterMulchingForm farmId={farmId} areaId={areaId} />
      )}
      {type === "organic_amendments" && (
        // TODO: save it once the endpoint exists.
        <RegisterOrganicAmendmentsForm onSubmit={() => {}} />
      )}
    </ScreenLayout>
  );
}
