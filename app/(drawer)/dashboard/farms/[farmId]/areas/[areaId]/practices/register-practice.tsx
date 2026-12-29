import { RegisterOrganicAmendmentsForm } from "@/components/practices/register-practice/organic_amendments/RegisterOrganicAmendmentsForm";
import { RegisterMulchingForm } from "@/components/practices/register-practice/mulching/RegisterMulchingForm";
import { PracticeLabel } from "@/components/practices/PracticeLabel";
import { PRACTICES } from "@/components/practices/utils";
import { ScreenLayout } from "@/components/ScreenLayout";
import { PRACTICE_COLORS } from "@/components/shared/models";
import type { PracticeType } from "@/server/models/practices";
import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

// Step 2 of starting a practice: the form of the practice picked in
// register-summary. farmId, areaId and type come from the route.
export default function RegisterPractice() {
  const { farmId, areaId, type } = useLocalSearchParams<{
    farmId: string;
    areaId: string;
    type: PracticeType;
  }>();
  const practice = PRACTICES.find(({ id }) => id === type);

  return (
    <ScreenLayout>
      <View className="flex-1 gap-3">
        {practice && (
          <PracticeLabel
            name={practice.name}
            color={PRACTICE_COLORS[practice.id]}
          />
        )}
        {type === "mulching" && (
          <RegisterMulchingForm farmId={farmId} areaId={areaId} />
        )}
        {type === "organic_amendments" && (
          <RegisterOrganicAmendmentsForm farmId={farmId} areaId={areaId} />
        )}
      </View>
    </ScreenLayout>
  );
}
